import { Output, streamText } from 'ai';
import { FollowUpsSchema, QuestionSchema, QuestionsSchema, type Questions, type QuestionsEvent } from '@/lib/schema';
import { FOLLOWUPS_SYSTEM, followUpsPrompt, QUESTIONS_SYSTEM, questionsPrompt } from '@/lib/prompts';
import { isMock, QUESTION_MAX_TOKENS, questionModel } from '@/lib/model';
import { limited, MAX_REQUEST, readAnswers } from '@/lib/limit';
import { mockFollowUps, mockQuestions } from '@/lib/mock';
import { cleanProfile, type Profile } from '@/lib/profile';
import { readRisk } from '@/lib/risk';
import { readIntent, readSuggestions } from '@/lib/route';

/* If the model is slow or returns something odd, the person still gets useful generic questions instead of an
   error (the guide matters more than perfect questions): the app's safety question plus these two. */
function fallback(request: string): Questions {
  return {
    intent: 'learn',
    suggestions: [],
    topic: request.slice(0, 60),
    // Unknown risk counts as 'depends': the app adds its own "Is this happening right now?" as the first question.
    risk: 'depends',
    safety: null,
    questions: [
      {
        id: 'level',
        text: 'How familiar are you with this?',
        why: 'Decides how much is explained and which terms are used.',
        options: ['Complete beginner', 'Know the basics', 'Done it before'],
      },
      {
        id: 'time',
        text: 'How much time do you have?',
        why: 'Decides how detailed the steps are.',
        options: ['10 minutes', 'An hour', 'A weekend'],
      },
    ],
  };
}

/* Follow-up fallback: one open question still lets the person steer the detailed guide. */
function followUpsFallback(request: string): Questions {
  return {
    intent: 'learn',
    suggestions: [],
    topic: request.slice(0, 60),
    safety: null,
    questions: [
      {
        id: 'focus',
        text: 'What should the detailed guide go deeper on?',
        why: 'Decides which part gets the extra steps and numbers.',
        options: ['The steps', 'Costs and numbers', 'What can go wrong'],
      },
    ],
  };
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const request = typeof body?.request === 'string' ? body.request.trim().slice(0, MAX_REQUEST) : '';
  if (!request) return Response.json({ error: 'Write what you want to learn.' }, { status: 400 });
  if (limited(req, 30)) return Response.json({ error: 'Too many requests. Try again in an hour.' }, { status: 429 });

  // deeper: the follow-up round after the first guide, built on the answers given so far.
  const deeper = body?.deeper === true;
  const answers = readAnswers(body?.answers);
  const profile = cleanProfile(body?.profile);
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: Questions, done: boolean) =>
        controller.enqueue(enc.encode(JSON.stringify({ data, done } satisfies QuestionsEvent) + '\n'));
      if (isMock()) {
        // Fixtures arrive one question at a time too, so the streaming UI can be worked on without a key.
        const data = deeper ? mockFollowUps() : mockQuestions(request);
        for (let n = 1; n < data.questions.length; n++) {
          send({ ...data, count: data.questions.length, questions: data.questions.slice(0, n) }, false);
          await new Promise((r) => setTimeout(r, 700));
        }
        send(data, true);
        controller.close();
        return;
      }
      await streamQuestions(req, request, deeper, answers, profile, send);
      controller.close();
    },
  });
  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

/* Sends a snapshot each time one more question is complete, so the first question shows while the model is still
   writing the rest. A question is complete once the model has started the next one; the last one, at the end. */
async function streamQuestions(
  req: Request,
  request: string,
  deeper: boolean,
  answers: ReturnType<typeof readAnswers>,
  profile: Profile,
  send: (data: Questions, done: boolean) => void,
) {
  const schema = deeper ? FollowUpsSchema : QuestionsSchema;
  let sent = 0;
  const started = Date.now();
  let firstMs = 0; // time to the first complete question: the wait the person sees
  let last: Questions | null = null;
  const snapshot = (p: Record<string, unknown>, upTo: number): Questions | null => {
    const qs = (Array.isArray(p.questions) ? p.questions : []).slice(0, upTo);
    const valid = qs
      .map((q) => QuestionSchema.safeParse(q))
      .filter((r) => r.success)
      .map((r) => r.data);
    if (valid.length < upTo) return null;
    return {
      intent: deeper ? undefined : readIntent(p.intent),
      suggestions: [],
      topic: typeof p.topic === 'string' ? p.topic : request.slice(0, 60),
      risk: deeper ? undefined : readRisk(p.risk),
      safety: typeof p.safety === 'string' ? p.safety : null,
      count: typeof p.count === 'number' ? p.count : undefined,
      questions: valid,
    };
  };
  try {
    const result = streamText({
      model: questionModel(),
      system: deeper ? FOLLOWUPS_SYSTEM : QUESTIONS_SYSTEM,
      prompt: deeper ? followUpsPrompt(request, answers, profile) : questionsPrompt(request, profile),
      output: Output.object({ schema }),
      abortSignal: req.signal,
      timeout: { firstChunkMs: 15_000, totalMs: 30_000 }, // Sonnet: slower than Haiku was
      maxRetries: 1,
      maxOutputTokens: QUESTION_MAX_TOKENS,
      onError: ({ error }) => console.error('questions stream error', error),
    });
    let partial: Record<string, unknown> = {};
    for await (const p of result.partialOutputStream) {
      partial = p as Record<string, unknown>;
      // unclear and refused requests have no questions; they wait for the suggestions at the end
      if (partial.intent === 'unclear' || partial.intent === 'refuse') continue;
      const n = Array.isArray(partial.questions) ? partial.questions.length - 1 : 0;
      if (n > sent) {
        const snap = snapshot(partial, n);
        if (snap) {
          sent = n;
          last = snap;
          firstMs ||= Date.now() - started;
          send(snap, false);
        }
      }
    }
    const final = schema.safeParse(partial);
    // One line per request so the routing class can be checked in the logs (no request text: it may be private).
    console.info('[questions] class', {
      intent: partial.intent,
      risk: partial.risk,
      questions: Array.isArray(partial.questions) ? partial.questions.length : 0,
      valid: final.success,
      firstMs: firstMs || undefined,
      totalMs: Date.now() - started,
    });
    if (final.success) return send(final.data, true);
    // The end did not validate: keep the questions that did, or fall back.
    const snap = snapshot(partial, Array.isArray(partial.questions) ? partial.questions.length : 0) ?? last;
    // An emergency has no questions by design: its class and first actions are enough.
    if (snap && (snap.questions.length || snap.risk === 'urgent')) return send(snap, true);
    if (partial.intent === 'unclear' || partial.intent === 'refuse')
      return send({ ...snapshot(partial, 0)!, suggestions: readSuggestions(partial.suggestions) }, true);
    throw new Error(`questions did not validate: ${final.error.message.slice(0, 200)}`);
  } catch (err) {
    console.error('questions failed, generic fallback (risk depends)', err);
    if (last) return send(last, true); // already showing some: keep them, stop here
    send({ ...(deeper ? followUpsFallback(request) : fallback(request)), fallback: true } as Questions, true);
  }
}
