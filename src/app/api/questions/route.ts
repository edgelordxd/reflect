import { generateText, Output } from 'ai';
import { FollowUpsSchema, QuestionsSchema, type Questions } from '@/lib/schema';
import { FOLLOWUPS_SYSTEM, followUpsPrompt, QUESTIONS_SYSTEM, questionsPrompt } from '@/lib/prompts';
import { isMock, keyShape, QUESTION_MAX_TOKENS, questionModel } from '@/lib/model';
import { limited, MAX_REQUEST, readAnswers } from '@/lib/limit';
import { mockFollowUps, mockQuestions } from '@/lib/mock';

/* If the model is slow or returns something odd, the person still gets three useful generic
   questions instead of an error: the guide matters more than perfect questions. */
function fallback(request: string): Questions {
  return {
    unclear: false,
    suggestions: [],
    topic: request.slice(0, 60),
    safety: null,
    questions: [
      {
        id: 'situation',
        text: 'What is your situation right now?',
        why: 'Decides where the guide starts and what it can skip.',
        options: ['Need it right now', 'Planning ahead', 'Just curious'],
      },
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
    unclear: false,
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
  if (isMock()) return Response.json(deeper ? mockFollowUps() : mockQuestions(request));

  try {
    const { output } = await generateText({
      model: questionModel(),
      system: deeper ? FOLLOWUPS_SYSTEM : QUESTIONS_SYSTEM,
      prompt: deeper ? followUpsPrompt(request, answers) : questionsPrompt(request),
      output: Output.object({ schema: deeper ? FollowUpsSchema : QuestionsSchema }),
      timeout: 12_000,
      maxRetries: 1,
      maxOutputTokens: QUESTION_MAX_TOKENS,
    });
    return Response.json(output);
  } catch (err) {
    console.error('questions failed', err);
    // Short reason for debugging from the browser (provider error text only, never request data or keys).
    const reason = `${(err as Error)?.name ?? 'Error'}: ${String((err as Error)?.message ?? err).slice(0, 300)} (${keyShape()})`;
    return Response.json({ ...(deeper ? followUpsFallback(request) : fallback(request)), fallback: true, reason });
  }
}
