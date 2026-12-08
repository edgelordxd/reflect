import type { Answer, GuideEvent, Questions, QuestionsEvent } from './schema';
import type { Photo } from './photo';
import { t } from '@/lib/i18n';
import { loadProfile } from '@/lib/profile';

/** Fired on window when a request fails because the device is offline; App shows the "connection lost" screen. */
export const OFFLINE_EVENT = 'app:offline';
/** A marker, never shown: App sees it and opens the offline screen instead. */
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

/** Reads NDJSON lines from a response body, one parsed object per complete line. False if the stream broke. */
async function readLines(res: Response, signal: AbortSignal | undefined, onLine: (v: unknown) => void) {
  if (!res.body) return false;
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = '';
  for (;;) {
    let chunk: ReadableStreamReadResult<string>;
    try {
      chunk = await reader.read();
    } catch (err) {
      if (signal?.aborted) throw err;
      if (!navigator.onLine) window.dispatchEvent(new Event(OFFLINE_EVENT));
      return false;
    }
    if (chunk.done) return true;
    buf += chunk.value;
    let nl: number;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      try {
        onLine(JSON.parse(line));
      } catch (err) {
        console.warn('[client] skipped a broken line', String(err).slice(0, 80));
      }
    }
  }
}

/**
 * First round (3-5 questions), or with deeper the follow-up round (1-3) built on the answers so far.
 * Streams: onUpdate gets every question complete so far as soon as it is written; resolves with the full set.
 */
export async function fetchQuestions(
  request: string,
  opts: { deeper?: boolean; answers?: Answer[]; signal?: AbortSignal; onUpdate?: (q: Questions) => void } = {},
): Promise<Questions> {
  const { deeper, answers, signal, onUpdate } = opts;
  const res = await send('/api/questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request, deeper, answers, profile: loadProfile() }),
    signal,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? t().errGeneric);
  }
  let last: Questions | null = null;
  let finished = false;
  await readLines(res, signal, (v) => {
    const e = v as QuestionsEvent;
    if (!e?.data) return;
    last = e.data;
    if (e.done) finished = true;
    else onUpdate?.(e.data);
  });
  if (last && (finished || (last as Questions).questions.length)) return last;
  throw new Error(t().errDropped);
}

/** How the guide is written: the detailed version, a simpler one, an emergency guide, a specialist topic (src/lib/route.ts). */
export type GuideMode = { detailed?: boolean; simpler?: boolean; urgent?: boolean; expert?: boolean };

/** Reads the guide as NDJSON events and hands each one over as soon as its line is complete. */
export async function streamGuide(
  request: string,
  answers: Answer[],
  mode: GuideMode,
  onEvent: (e: GuideEvent) => void,
  signal?: AbortSignal,
) {
  const res = await send('/api/guide', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request, answers, ...mode, profile: loadProfile() }),
    signal,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? t().errGuideStart);
  }
  let finished = false;
  await readLines(res, signal, (v) => {
    const e = v as GuideEvent;
    if (!e?.kind) return;
    if (e.kind !== 'block') finished = true;
    onEvent(e);
  });
  // The connection dropped without a final event (timeout, phone went to sleep).
  if (!finished) onEvent({ kind: 'error', message: t().errDroppedShort });
}

/** Found photos by query, shared by the stream (which starts the search as soon as a photo block arrives) and the
 *  block itself, so the search and the download run while the person reads the text above. null = no photo. */
const photos = new Map<string, Promise<Photo | null>>();

export function loadPhoto(query: string): Promise<Photo | null> {
  const key = query.trim().toLowerCase();
  let p = photos.get(key);
  if (!p) {
    p = fetch(`/api/photo?q=${encodeURIComponent(key)}`)
      .then((r) => (r.ok ? (r.json() as Promise<{ photo: Photo | null }>) : { photo: null }))
      .then(({ photo }) => (photo ? preload(photo) : null))
      .catch((err) => {
        console.warn('[photo] not loaded:', String(err).slice(0, 80));
        photos.delete(key); // a network blip should not hide the photo for the whole visit
        return null;
      });
    photos.set(key, p);
  }
  return p;
}

/** Resolves once the browser has the file, so the photo appears whole; null if it fails to load. */
function preload(photo: Photo): Promise<Photo | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => resolve(photo);
    img.onerror = () => {
      console.warn('[photo] file failed to load');
      resolve(null);
    };
    img.src = photo.src;
  });
}
