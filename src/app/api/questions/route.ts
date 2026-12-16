import { Output, streamText } from 'ai';
import { FollowUpsSchema, QuestionsSchema, type Questions } from '@/lib/schema';
import { toSnapshot } from '@/lib/questions-stream';
import { FOLLOWUPS_SYSTEM, followUpsPrompt, QUESTIONS_SYSTEM, questionsPrompt } from '@/lib/prompts';
import { isMock, questionModel } from '@/lib/model';
import { QUESTION_MAX_TOKENS } from '@/lib/constants/model';
import { limited, readAnswers } from '@/lib/limit';
import { MAX_REQUEST, MAX_TOPIC } from '@/lib/constants';
import { mockFollowUps, mockQuestions } from '@/lib/mock';
import { cleanProfile } from '@/lib/profile';
import { readDevice } from '@/lib/device';
import { isModelRefusal, readSuggestions, refusal } from '@/lib/route';
import {
  FALLBACK_FOLLOW_UPS,
  FALLBACK_QUESTIONS,
  LOG_PREVIEW,
  MOCK_QUESTION_MS,
  QUESTIONS_PER_HOUR,
} from './constants';
import type { QuestionsEvent } from '@/types/guide';
import type { Device } from '@/types/device';
import type { Profile } from '@/types/profile';

/* If the model is slow or returns something odd, the person still gets useful generic questions instead of an
   error (the guide matters more than perfect questions): the app's safety question plus these two. */
function fallback(request: string): Questions {
  return {
    intent: 'learn',
    suggestions: [],
    topic: request.slice(0, MAX_TOPIC),
    // Unknown risk counts as 'depends': the app adds its own "Is this happening right now?" as the first question.
    risk: 'depends',
    safety: null,
    questions: FALLBACK_QUESTIONS,
  };
}

/* Follow-up fallback: one open question still lets the person steer the detailed guide. */
function followUpsFallback(request: string): Questions {
  return {
    intent: 'learn',
    suggestions: [],
    topic: request.slice(0, MAX_TOPIC),
    safety: null,
    questions: FALLBACK_FOLLOW_UPS,
  };
}

export async function POST(httpRequest: Request) {
  const body = await httpRequest.json().catch(() => null);
  const request = typeof body?.request === 'string' ? body.request.trim().slice(0, MAX_REQUEST) : '';
  if (!request) return Response.json({ error: 'Write what you want to learn.' }, { status: 400 });
  if (limited(httpRequest, QUESTIONS_PER_HOUR))
    return Response.json({ error: 'Too many requests. Try again in an hour.' }, { status: 429 });

  // deeper: the follow-up round after the first guide, built on the answers given so far.
  const deeper = body?.deeper === true;
  const answers = readAnswers(body?.answers);
  const profile = cleanProfile(body?.profile);
  const device = readDevice(body?.device, httpRequest.headers);
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: Questions, done: boolean) =>
        controller.enqueue(encoder.encode(JSON.stringify({ data, done } satisfies QuestionsEvent) + '\n'));
      if (isMock()) {
        // Fixtures arrive one question at a time too, so the streaming UI can be worked on without a key.
        const data = deeper ? mockFollowUps() : mockQuestions(request);
        for (let shown = 1; shown < data.questions.length; shown++) {
          send({ ...data, count: data.questions.length, questions: data.questions.slice(0, shown) }, false);
          await new Promise((resolve) => setTimeout(resolve, MOCK_QUESTION_MS));
        }
        send(data, true);
        controller.close();
        return;
      }
      await streamQuestions(httpRequest, request, deeper, answers, profile, device, send);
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
  httpRequest: Request,
  request: string,
  deeper: boolean,
  answers: ReturnType<typeof readAnswers>,
  profile: Profile,
  device: Device,
  send: (data: Questions, done: boolean) => void,
) {
  const schema = deeper ? FollowUpsSchema : QuestionsSchema;
  let sent = 0;
  const started = Date.now();
  let firstMs = 0; // time to the first complete question: the wait the person sees
  let last: Questions | null = null;
  const snapshot = (partialOutput: Record<string, unknown>, upTo: number) =>
    toSnapshot(partialOutput, upTo, request, deeper);
  let streamFailed = false; // a provider error (a bad or expired key) also ends with an empty answer
  try {
    const result = streamText({
      model: questionModel(),
      system: deeper ? FOLLOWUPS_SYSTEM : QUESTIONS_SYSTEM,
      prompt: deeper ? followUpsPrompt(request, answers, profile, device) : questionsPrompt(request, profile, device),
      output: Output.object({ schema }),
      abortSignal: httpRequest.signal,
      timeout: { firstChunkMs: 15_000, totalMs: 30_000 }, // Sonnet: slower than Haiku was
      maxRetries: 1,
      maxOutputTokens: QUESTION_MAX_TOKENS,
      onError: ({ error }) => {
        streamFailed = true;
        console.error('questions stream error', error);
      },
    });
    let partial: Record<string, unknown> = {};
    for await (const partialOutput of result.partialOutputStream) {
      partial = partialOutput as Record<string, unknown>;
      // unclear and refused requests have no questions; they wait for the suggestions at the end
      if (partial.intent === 'unclear' || partial.intent === 'refuse') continue;
      // The last question in the stream may still be half-written: only the ones before it are complete.
      const complete = Array.isArray(partial.questions) ? partial.questions.length - 1 : 0;
      if (complete > sent) {
        const completeSnapshot = snapshot(partial, complete);
        if (completeSnapshot) {
          sent = complete;
          last = completeSnapshot;
          firstMs ||= Date.now() - started;
          send(completeSnapshot, false);
        }
      }
    }
    const final = schema.safeParse(partial);
    const finishReason = await Promise.resolve(result.finishReason).catch((error) => {
      console.warn('questions finish reason unavailable', String(error).slice(0, LOG_PREVIEW));
      return undefined;
    });
    // One line per request so the routing class can be checked in the logs (no request text: it may be private).
    console.info('[questions] class', {
      intent: partial.intent,
      risk: partial.risk,
      questions: Array.isArray(partial.questions) ? partial.questions.length : 0,
      valid: final.success,
      finishReason,
      firstMs: firstMs || undefined,
      totalMs: Date.now() - started,
    });
    if (final.success) return send(final.data, true);
    // The model refused outright (eval: "hack my ex's account" came back empty in 0.9 s): show the refuse screen.
    // An empty answer after a provider error is not a refusal: fall through to the generic questions.
    if (!deeper && !streamFailed && isModelRefusal(partial, finishReason)) return send(refusal(request), true);
    // The end did not validate: keep the questions that did, or fall back.
    const completeSnapshot = snapshot(partial, Array.isArray(partial.questions) ? partial.questions.length : 0) ?? last;
    // An emergency has no questions by design: its class and first actions are enough.
    if (completeSnapshot && (completeSnapshot.questions.length || completeSnapshot.risk === 'urgent'))
      return send(completeSnapshot, true);
    if (partial.intent === 'unclear' || partial.intent === 'refuse')
      return send({ ...snapshot(partial, 0)!, suggestions: readSuggestions(partial.suggestions) }, true);
    throw new Error(`questions did not validate: ${final.error.message.slice(0, LOG_PREVIEW)}`);
  } catch (error) {
    console.error('questions failed, generic fallback (risk depends)', error);
    if (last) return send(last, true); // already showing some: keep them, stop here
    send(deeper ? followUpsFallback(request) : fallback(request), true);
  }
}
