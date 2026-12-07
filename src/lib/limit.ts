/* A small per-IP limit so a public demo link cannot burn the API budget.
   In memory per function instance: good enough for a demo, not a billing system. */
const hits = new Map<string, number[]>();

export function limited(req: Request, max: number, windowMs = 60 * 60 * 1000): boolean {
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
