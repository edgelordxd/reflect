import { streamText } from 'ai';
import { createBlockParser } from '@/lib/jsonl';
import { GUIDE_SYSTEM, guidePrompt } from '@/lib/prompts';
import { guideModel, isMock } from '@/lib/model';
import { limited, MAX_ANSWER, MAX_REQUEST } from '@/lib/limit';
import { mockGuideText } from '@/lib/mock';
import type { Answer, GuideEvent } from '@/lib/schema';

export const maxDuration = 180;

function readAnswers(raw: unknown): Answer[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 3)
    .flatMap((a) =>
      typeof a?.question === 'string' && typeof a?.answer === 'string'
        ? [{ question: a.question.slice(0, MAX_ANSWER), answer: a.answer.slice(0, MAX_ANSWER) }]
        : [],
    );
}

/** Mock: the fixture text, cut into chunks with small delays, so the UI sees a real stream. */
async function* mockStream(request: string) {
  const text = mockGuideText(request);
  for (let i = 0; i < text.length; i += 40) {
    await new Promise((r) => setTimeout(r, 25));
    yield text.slice(i, i + 40);
  }
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const request = typeof body?.request === 'string' ? body.request.trim().slice(0, MAX_REQUEST) : '';
  if (!request) return Response.json({ error: 'Write what you want to learn.' }, { status: 400 });
  if (limited(req, 12)) return Response.json({ error: 'Too many guides. Try again in an hour.' }, { status: 429 });
  const answers = readAnswers(body?.answers);

  const textStream: AsyncIterable<string> = isMock()
    ? mockStream(request)
    : streamText({
        model: guideModel(),
        system: GUIDE_SYSTEM,
        prompt: guidePrompt(request, answers),
        abortSignal: req.signal,
        timeout: { firstChunkMs: 30_000, chunkMs: 20_000, totalMs: 170_000 },
        maxRetries: 1,
        onError: ({ error }) => console.error('guide stream error', error),
      }).textStream;

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (e: GuideEvent) => controller.enqueue(enc.encode(JSON.stringify(e) + '\n'));
      let blocks = 0;
      const parser = createBlockParser(
        (block) => {
          blocks++;
          send({ kind: 'block', block });
        },
        (line, why) => console.warn('skipped block:', why, line.slice(0, 120)),
      );
      try {
        for await (const chunk of textStream) parser.push(chunk);
        parser.end();
        send(blocks ? { kind: 'done' } : { kind: 'error', message: 'The guide came back empty. Try again.' });
      } catch (err) {
        console.error('guide failed', err);
        // Keep what already arrived: a guide cut off at section 4 is still useful.
        send({ kind: 'error', message: blocks ? 'The guide stopped early.' : 'Could not write the guide. Try again.' });
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
