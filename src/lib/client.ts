import type { Answer, GuideEvent, Questions } from './schema';

/** Fired on window when a request fails because the device is offline; App shows the "connection lost" screen. */
export const OFFLINE_EVENT = 'app:offline';
export const OFFLINE_MESSAGE = 'No internet connection.';

/** fetch that tells the app when the network, not the server, failed. Aborts are passed through untouched. */
async function send(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (err) {
    if (init.signal?.aborted) throw err;
    window.dispatchEvent(new Event(OFFLINE_EVENT));
    throw new Error(OFFLINE_MESSAGE, { cause: err });
  }
}

/** First round (3-5 questions), or with deeper the follow-up round (1-3) built on the answers so far. */
export async function fetchQuestions(
  request: string,
  opts: { deeper?: boolean; answers?: Answer[]; signal?: AbortSignal } = {},
): Promise<Questions> {
  const { deeper, answers, signal } = opts;
  const res = await send('/api/questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request, deeper, answers }),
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
  detailed = false,
) {
  const res = await send('/api/guide', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request, answers, detailed }),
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
    let chunk: ReadableStreamReadResult<string>;
    try {
      chunk = await reader.read();
    } catch (err) {
      if (signal?.aborted) throw err;
      if (!navigator.onLine) window.dispatchEvent(new Event(OFFLINE_EVENT));
      break; // reported below as a dropped connection
    }
    const { value, done } = chunk;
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
