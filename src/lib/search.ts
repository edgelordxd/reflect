/* Server only: one web search for the facts behind a guide on laws, taxes, money or health. The guide route runs it
   before writing (the found facts go into the prompt), and /api/sources runs it after, for guides with a key number. */
import { generateText } from 'ai';
import { sourcesModel } from './model';
import { SOURCES_MAX_TOKENS } from './constants/model';
import { LOG_PREVIEW } from './constants';
import { BOT_BLOCK_STATUSES, MAX_FACTS, MAX_QUERY, MAX_SOURCES, SOURCE_CHECK_MS } from './constants/sources';
import { cleanSources } from './sources';
import { SOURCES_PROMPT } from './prompts';
import type { Answer, Source } from '@/types/guide';
import type { Device } from '@/types/device';
import type { Profile } from '@/types/profile';

type Search = {
  request: string;
  title?: string;
  answers: Answer[];
  profile: Profile;
  device?: Device;
  signal: AbortSignal;
};

/** The search engine reads the message as its query, so it is one short line: the request, what they answered
 *  (their group, income, city), where they live (the profile, else the IP country) and the current year. "ФОП" alone finds old general guides;
 *  "ФОП 3 група IT 2 млн 2026" finds this year's rates. */
export function searchQuery(request: string, answers: Answer[], profile: Profile, year: number, device: Device = {}) {
  const said = answers.map((item) => item.answer.trim()).filter(Boolean);
  return [request, ...said, profile.place ?? device.country, String(year)]
    .filter(Boolean)
    .join('; ')
    .slice(0, MAX_QUERY);
}

/** Whether a source stays after its check. Only a page that answered "gone" or an error is dropped; a timeout or a
 *  network failure keeps it (official sites such as diia.gov.ua sometimes refuse a server abroad, yet open for a
 *  person), and so do 401/403/429, where the site turns away scripts but not browsers. */
export const keepsSource = (status: number | 'no answer') =>
  status === 'no answer' || status < 400 || BOT_BLOCK_STATUSES.includes(status);

/** Checks the pages in parallel: a dead link under a guide undermines it. */
async function reachable(sources: Source[], signal: AbortSignal) {
  const statuses = await Promise.all(
    sources.map(async (source): Promise<number | 'no answer'> => {
      try {
        const page = await fetch(source.url, {
          redirect: 'follow',
          signal: AbortSignal.any([signal, AbortSignal.timeout(SOURCE_CHECK_MS)]),
        });
        void page.body?.cancel(); // only the status matters
        return page.status;
      } catch (error) {
        console.warn('[search] no answer, kept', source.url, String(error).slice(0, LOG_PREVIEW));
        return 'no answer';
      }
    }),
  );
  return sources.filter((source, index) => {
    const status = statuses[index] ?? 'no answer';
    if (!keepsSource(status)) console.warn('[search] dropped', source.url, status);
    return keepsSource(status);
  });
}

/** Pages the search really returned (never links the model writes) and the facts it read on them; empty on failure. */
export async function searchFacts({ request, title, answers, profile, device, signal }: Search) {
  const empty = { sources: [] as Source[], facts: '' };
  const model = sourcesModel();
  if (!model) return empty;

  const today = new Date();
  const started = Date.now();
  try {
    const result = await generateText({
      model,
      system: `${SOURCES_PROMPT}\nToday: ${today.toISOString().slice(0, 10)}${title ? `\nGuide title: ${title}` : ''}`,
      prompt: searchQuery(request, answers, profile, today.getFullYear(), device),
      abortSignal: signal,
      maxRetries: 0,
      maxOutputTokens: SOURCES_MAX_TOKENS,
    });

    const found = result.sources.flatMap((source) =>
      source.sourceType === 'url' ? [{ url: source.url, title: source.title }] : [],
    );
    // Rank and dedupe all of them first, then check: a dead official page gives way to the next one found.
    const sources = (await reachable(cleanSources(found, found.length), signal)).slice(0, MAX_SOURCES);
    // No pages, no facts: text without a search behind it is the model's memory, which is what this avoids.
    const facts = sources.length ? result.text.trim().slice(0, MAX_FACTS) : '';
    console.info('[search]', {
      found: found.length,
      kept: sources.length,
      facts: facts.length,
      ms: Date.now() - started,
    });
    if (!sources.length) console.warn('[search] no pages; the model wrote:', result.text.slice(0, LOG_PREVIEW));
    return { sources, facts };
  } catch (error) {
    console.warn('[search] none, search failed', String(error).slice(0, LOG_PREVIEW));
    return empty;
  }
}
