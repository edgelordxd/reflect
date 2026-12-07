import type { Answer, GuideEvent, Questions } from './schema';

export async function fetchQuestions(request: string, signal?: AbortSignal): Promise<Questions> {
  const res = await fetch('/api/questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request }),
    signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? 'Something went wrong. Try again.');
  return data as Questions;
}

/** Reads the guide as NDJSON events and hands each one over as soon as its line is complete. */
export async function streamGuide(
  request: string,
  answers: Answer[],
  onEvent: (e: GuideEvent) => void,
  signal?: AbortSignal,
) {
  const res = await fetch('/api/guide', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request, answers }),
    signal,
  });
  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? 'Could not start the guide. Try again.');
  }
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = '';
  let finished = false;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += value;
    let nl: number;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      try {
        const e = JSON.parse(line) as GuideEvent;
        if (e.kind !== 'block') finished = true;
        onEvent(e);
      } catch {
        /* a broken line from the network: skip it */
      }
    }
  }
  // The connection dropped without a final event (timeout, phone went to sleep).
  if (!finished) onEvent({ kind: 'error', message: 'The connection dropped.' });
}
