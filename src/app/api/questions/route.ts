import { generateText, Output } from 'ai';
import { QuestionsSchema, type Questions } from '@/lib/schema';
import { QUESTIONS_SYSTEM, questionsPrompt } from '@/lib/prompts';
import { isMock, questionModel } from '@/lib/model';
import { limited, MAX_REQUEST } from '@/lib/limit';
import { mockQuestions } from '@/lib/mock';

/* If the model is slow or returns something odd, the person still gets three useful generic
   questions instead of an error: the guide matters more than perfect questions. */
function fallback(request: string): Questions {
  return {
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

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const request = typeof body?.request === 'string' ? body.request.trim().slice(0, MAX_REQUEST) : '';
  if (!request) return Response.json({ error: 'Write what you want to learn.' }, { status: 400 });
  if (limited(req, 30)) return Response.json({ error: 'Too many requests. Try again in an hour.' }, { status: 429 });

  if (isMock()) return Response.json(mockQuestions(request));

  try {
    const { output } = await generateText({
      model: questionModel(),
      system: QUESTIONS_SYSTEM,
      prompt: questionsPrompt(request),
      output: Output.object({ schema: QuestionsSchema }),
      timeout: 12_000,
      maxRetries: 1,
    });
    return Response.json(output);
  } catch (err) {
    console.error('questions failed', err);
    return Response.json({ ...fallback(request), fallback: true });
  }
}
