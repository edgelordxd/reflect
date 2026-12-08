import { env } from '@/env';
import type { Answer } from '@/types/guide';
/* A small per-IP limit so a public demo link cannot burn the API budget.
   In memory per function instance: good enough for a demo, not a billing system. */
const requestTimesByIp = new Map<string, number[]>();

/** True when this IP already made `max` requests within the window; otherwise counts this one. */
export function limited(request: Request, max: number, windowMs = 60 * 60 * 1000): boolean {
  if (env.RATE_LIMIT === 'off') return false; // local eval runs only (see src/env.ts)

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const recent = (requestTimesByIp.get(ip) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= max) return true;

  recent.push(now);
  requestTimesByIp.set(ip, recent);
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
    .flatMap((item) =>
      typeof item?.question === 'string' && typeof item?.answer === 'string'
        ? [{ question: item.question.slice(0, MAX_ANSWER), answer: item.answer.slice(0, MAX_ANSWER) }]
        : [],
    );
}
