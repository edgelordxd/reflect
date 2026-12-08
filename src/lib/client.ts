import type { Questions } from './schema';
import { getStrings } from '@/lib/i18n';
import { loadProfile } from '@/lib/profile';
import type { Answer, GuideEvent, GuideMode, Photo, QuestionsEvent, Source } from '@/types/guide';
import { OFFLINE_EVENT, OFFLINE_MESSAGE } from './constants/client';
import { LOG_PREVIEW } from './constants';

/** fetch that tells the app when the network, not the server, failed. Aborts are passed through untouched. */
async function send(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (error) {
    if (init.signal?.aborted) throw error;
    window.dispatchEvent(new Event(OFFLINE_EVENT));
    throw new Error(OFFLINE_MESSAGE, { cause: error });
  }
}

/** Reads NDJSON lines from a response body, one parsed object per complete line. False if the stream broke. */
async function readLines(response: Response, signal: AbortSignal | undefined, onLine: (value: unknown) => void) {
  if (!response.body) return false;

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';

  for (;;) {
    let chunk: ReadableStreamReadResult<string>;
    try {
      chunk = await reader.read();
    } catch (error) {
      if (signal?.aborted) throw error;
      if (!navigator.onLine) window.dispatchEvent(new Event(OFFLINE_EVENT));
      return false;
    }

    if (chunk.done) return true;
    buffer += chunk.value;

    // Hand over every complete line; a half line waits in the buffer for the next chunk.
    let newlineAt: number;
    while ((newlineAt = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, newlineAt).trim();
      buffer = buffer.slice(newlineAt + 1);
      if (!line) continue;

      try {
        onLine(JSON.parse(line));
      } catch (error) {
        console.warn('[client] skipped a broken line', String(error).slice(0, LOG_PREVIEW));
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
  options: {
    deeper?: boolean;
    answers?: Answer[];
    signal?: AbortSignal;
    onUpdate?: (questions: Questions) => void;
  } = {},
): Promise<Questions> {
  const { deeper, answers, signal, onUpdate } = options;
  const response = await send('/api/questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request, deeper, answers, profile: loadProfile() }),
    signal,
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error ?? getStrings().errGeneric);
  }

  let latest: Questions | null = null;
  let finished = false;

  await readLines(response, signal, (value) => {
    const event = value as QuestionsEvent;
    if (!event?.data) return;
    latest = event.data;
    if (event.done) finished = true;
    else onUpdate?.(event.data);
  });

  // A cut-off stream still counts if some questions arrived.
  if (latest && (finished || (latest as Questions).questions.length)) return latest;
  throw new Error(getStrings().errDropped);
}

/** Reads the guide as NDJSON events and hands each one over as soon as its line is complete. */
export async function streamGuide(
  request: string,
  answers: Answer[],
  mode: GuideMode,
  onEvent: (event: GuideEvent) => void,
  signal?: AbortSignal,
) {
  const response = await send('/api/guide', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request, answers, ...mode, profile: loadProfile() }),
    signal,
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error ?? getStrings().errGuideStart);
  }

  let finished = false;

  await readLines(response, signal, (value) => {
    const event = value as GuideEvent;
    if (!event?.kind) return;
    if (event.kind === 'done' || event.kind === 'error') finished = true;
    onEvent(event);
  });

  // The connection dropped without a final event (timeout, phone went to sleep).
  if (!finished) onEvent({ kind: 'error', message: getStrings().errDroppedShort });
}

/** Found photos by query, shared by the stream (which starts the search as soon as a photo block arrives) and the
 *  block itself, so the search and the download run while the person reads the text above. null = no photo. */
const photos = new Map<string, Promise<Photo | null>>();

/** Real pages behind a guide's facts, from a web search on the server; [] when there are none or it fails. */
export async function fetchSources(
  request: string,
  title: string,
  answers: Answer[],
  signal?: AbortSignal,
): Promise<Source[]> {
  try {
    const response = await fetch('/api/sources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Answers and profile carry the country, so the search finds that country's official pages.
      body: JSON.stringify({ request, title, answers, profile: loadProfile() }),
      signal,
    });
    if (!response.ok) return [];
    const data = (await response.json()) as { sources?: Source[] };
    return Array.isArray(data.sources) ? data.sources : [];
  } catch (error) {
    if (!signal?.aborted) console.warn('[sources] not loaded:', String(error).slice(0, LOG_PREVIEW));
    return [];
  }
}

export function loadPhoto(query: string): Promise<Photo | null> {
  const key = query.trim().toLowerCase();
  let pending = photos.get(key);

  if (!pending) {
    pending = fetch(`/api/photo?q=${encodeURIComponent(key)}`)
      .then((response) => (response.ok ? (response.json() as Promise<{ photo: Photo | null }>) : { photo: null }))
      .then(({ photo }) => (photo ? preload(photo) : null))
      .catch((error) => {
        console.warn('[photo] not loaded:', String(error).slice(0, LOG_PREVIEW));
        photos.delete(key); // a network blip should not hide the photo for the whole visit
        return null;
      });
    photos.set(key, pending);
  }

  return pending;
}

/** Resolves once the browser has the file, so the photo appears whole; null if it fails to load. */
function preload(photo: Photo): Promise<Photo | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.referrerPolicy = 'no-referrer';
    image.onload = () => resolve(photo);
    image.onerror = () => {
      console.warn('[photo] file failed to load');
      resolve(null);
    };
    image.src = photo.src;
  });
}
