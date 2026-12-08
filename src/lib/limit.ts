import { env } from '@/env';
import type { Answer } from '@/types/guide';
/* A small per-IP limit so a public demo link cannot burn the API budget.
   In memory per function instance: good enough for a demo, not a billing system. */
const hits = new Map<string, number[]>();

export function limited(req: Request, max: number, windowMs = 60 * 60 * 1000): boolean {
  if (env.RATE_LIMIT === 'off') return false; // local eval runs only (see src/env.ts)
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) return true;
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

export const MAX_REQUEST = 300;
export const MAX_ANSWER = 200;

/** Answers from the client, trimmed: up to 5 first questions + 3 follow-ups + 1 "change" note. */
export const MAX_ANSWERS = 9;
export function readAnswers(raw: unknown): Answer[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, MAX_ANSWERS)
    .flatMap((a) =>
      typeof a?.question === 'string' && typeof a?.answer === 'string'
        ? [{ question: a.question.slice(0, MAX_ANSWER), answer: a.answer.slice(0, MAX_ANSWER) }]
        : [],
    );
}
