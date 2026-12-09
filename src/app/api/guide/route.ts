import { streamText } from 'ai';
import { createBlockParser } from '@/lib/jsonl';
import { GUIDE_SYSTEM, guidePrompt } from '@/lib/prompts';
import { guideModel, isMock } from '@/lib/model';
import { GUIDE_MAX_TOKENS } from '@/lib/constants/model';
import { limited, readAnswers } from '@/lib/limit';
import { MAX_REQUEST } from '@/lib/constants';
import { mockGuideText } from '@/lib/mock';
import { cleanProfile } from '@/lib/profile';
import { readDevice } from '@/lib/device';
import { readStep } from '@/lib/roadmap';
import { searchFacts } from '@/lib/search';
import { cleanSources } from '@/lib/sources';
import { MOCK_SOURCES } from '@/lib/constants/sources';
import type { GuideEvent, GuideMode } from '@/types/guide';
import { GUIDES_PER_HOUR, LOG_PREVIEW, MOCK_CHUNK_MS, MOCK_CHUNK_SIZE, SEARCH_TIMEOUT_MS } from './constants';

export const maxDuration = 180;

/** Mock: the fixture text, cut into chunks with small delays, so the UI sees a real stream. */
async function* mockStream(request: string, mode: GuideMode) {
  const text = mockGuideText(request, mode);
  for (let start = 0; start < text.length; start += MOCK_CHUNK_SIZE) {
    await new Promise((resolve) => setTimeout(resolve, MOCK_CHUNK_MS));
    yield text.slice(start, start + MOCK_CHUNK_SIZE);
  }
}

export async function POST(httpRequest: Request) {
  const body = await httpRequest.json().catch(() => null);
  const request = typeof body?.request === 'string' ? body.request.trim().slice(0, MAX_REQUEST) : '';
  if (!request) return Response.json({ error: 'Write what you want to learn.' }, { status: 400 });
  if (limited(httpRequest, GUIDES_PER_HOUR))
    return Response.json({ error: 'Too many guides. Try again in an hour.' }, { status: 429 });
  const answers = readAnswers(body?.answers);
  const mode: GuideMode = {
    detailed: body?.detailed === true,
    urgent: body?.urgent === true,
    expert: body?.expert === true,
    simpler: body?.simpler === true,
    roadmap: body?.roadmap === true,
    step: readStep(body?.step),
  };

  const profile = cleanProfile(body?.profile);
  const device = readDevice(body?.device, httpRequest.headers);
  // Laws, taxes, money and health: the guide is written from what a web search finds today, not from memory.
  const grounded = !!mode.expert && !mode.urgent;

  /** The search (when grounded), then the model's text stream; in mock mode, the fixture and fixed sources. */
  const write = async () => {
    if (isMock())
      return {
        sources: grounded ? cleanSources(MOCK_SOURCES) : [],
        result: null,
        textStream: mockStream(request, mode),
      };

    const { sources, facts } = grounded
      ? await searchFacts({
          request,
          answers,
          profile,
          device,
          signal: AbortSignal.any([httpRequest.signal, AbortSignal.timeout(SEARCH_TIMEOUT_MS)]),
        })
      : { sources: [], facts: '' };

    const result = streamText({
      model: guideModel(),
      system: GUIDE_SYSTEM,
      prompt: guidePrompt(request, answers, mode, profile, facts, device),
      abortSignal: httpRequest.signal,
      timeout: { firstChunkMs: 30_000, chunkMs: 20_000, totalMs: 170_000 },
      maxRetries: 1,
      maxOutputTokens: GUIDE_MAX_TOKENS,
      onError: ({ error }) => console.error('guide stream error', error),
    });
    return { sources, result, textStream: result.textStream as AsyncIterable<string> };
  };

  const started = Date.now();
  const encoder = new TextEncoder();
  // The reader left (tab closed, back to home): stop sending. The model call itself stops through httpRequest.signal.
  let gone = false;
  const stream = new ReadableStream({
    cancel() {
      gone = true;
    },
    async start(controller) {
      const send = (event: GuideEvent) => {
        if (!gone) controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'));
      };
      let blocks = 0;
      let skipped = 0; // lines the model wrote that failed zod: the evals expect 0

      const parser = createBlockParser(
        (block) => {
          blocks++;
          send({ kind: 'block', block });
        },
        (line, why) => {
          skipped++;
          console.warn('skipped block:', why, line.slice(0, LOG_PREVIEW));
        },
      );
      try {
        const { sources, result, textStream } = await write();
        // The pages behind the facts, before the first block: the page shows them under the guide.
        if (sources.length) send({ kind: 'sources', sources });

        let firstMs = 0;
        for await (const chunk of textStream) {
          if (gone) break;
          firstMs ||= Date.now() - started;
          parser.push(chunk);
        }
        parser.end();
        // Timing and token use ride along with 'done' (no content), to watch speed and the prepaid budget.
        const usage = await result?.usage;
        const stats = {
          firstMs,
          totalMs: Date.now() - started,
          outputTokens: usage?.outputTokens,
          reasoningTokens: usage?.outputTokenDetails?.reasoningTokens,
          skipped,
        };
        send(blocks ? { kind: 'done', stats } : { kind: 'error', message: 'The guide came back empty. Try again.' });
      } catch (error) {
        if (gone) return; // aborted with the request: nothing to report and nobody to tell
        console.error('guide failed', error);
        // Keep what already arrived: a guide cut off at section 4 is still useful.
        send({ kind: 'error', message: blocks ? 'The guide stopped early.' : 'Could not write the guide. Try again.' });
      }
      if (!gone) controller.close();
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
