/* Real photos for guide blocks: the model writes a short English search query, this code finds an openly licensed
   photo for it. Openverse (Flickr, Wikimedia and others) and Wikimedia Commons, neither needs a key. A photo is used only
   if its title or tags name what was asked and the file really loads; otherwise there is no photo and the block hides. */

import type { Photo } from '@/types/guide';
import {
  CANDIDATES_TO_CHECK,
  COMMONS_FILE_NAMESPACE,
  COMMONS_LIMIT,
  MAX_ASPECT_RATIO,
  MAX_ORIGINAL_WIDTH,
  MIN_ASPECT_RATIO,
  MIN_HEIGHT,
  MIN_WIDTH,
  MIN_WORD_LENGTH,
  OPENVERSE_MS,
  OPENVERSE_PAGE_SIZE,
  STEM_LENGTH,
  STEP_MS,
  STOP_WORDS,
  THUMBNAIL_WIDTH,
  USER_AGENT,
} from './constants/photo';
import { LOG_PREVIEW } from './constants';

/** A found photo before the load check. text is what the match is scored on (title, tags, description). */
export type Candidate = Photo & { text: string };

/** Query words that carry meaning, cut to a short stem so "wrenches" matches "wrench" and "proofing" "proof". */
export function queryStems(query: string): string[] {
  return [
    ...new Set(
      query
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((word) => word.length >= MIN_WORD_LENGTH && !STOP_WORDS.has(word))
        .map((word) => word.slice(0, STEM_LENGTH)),
    ),
  ];
}

/** How many query stems the candidate's text contains. */
export function score(candidate: Pick<Candidate, 'text'>, stems: string[]): number {
  const text = candidate.text.toLowerCase();
  return stems.filter((stem) => text.includes(stem)).length;
}

/** Usable on a phone: not a thin strip, big enough to stay sharp at 390 px wide. */
const fitsPhone = (candidate: Candidate) => {
  const aspectRatio = candidate.width / candidate.height;
  return (
    candidate.width >= MIN_WIDTH &&
    candidate.height >= MIN_HEIGHT &&
    aspectRatio <= MAX_ASPECT_RATIO &&
    aspectRatio >= MIN_ASPECT_RATIO
  );
};

/** Candidates that name at least half of what was asked (all of it for one or two words), best first. */
export function rank(candidates: Candidate[], query: string): Candidate[] {
  const stems = queryStems(query);
  if (!stems.length) return [];

  const minScore = stems.length <= 2 ? stems.length : Math.ceil(stems.length / 2);

  return candidates
    .filter(fitsPhone)
    .map((candidate, order) => ({ candidate, score: score(candidate, stems), order }))
    .filter((scored) => scored.score >= minScore)
    .sort((first, second) => second.score - first.score || first.order - second.order) // ties keep the source's own relevance order
    .map((scored) => scored.candidate);
}

const stripTags = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

type OpenverseResult = {
  url?: string;
  thumbnail?: string;
  width?: number;
  height?: number;
  title?: string;
  creator?: string;
  license?: string;
  license_version?: string;
  foreign_landing_url?: string;
  tags?: { name?: string }[];
};

/** Openverse result -> candidate. Very large originals are swapped for Openverse's own thumbnail. */
export function fromOpenverse(result: OpenverseResult): Candidate | null {
  if (!result.url || !result.width || !result.height || !result.foreign_landing_url) return null;

  const licenseCode = (result.license ?? '').toLowerCase();
  const license =
    licenseCode === 'cc0'
      ? 'CC0'
      : licenseCode === 'pdm'
        ? 'Public domain'
        : `CC ${licenseCode.toUpperCase()} ${result.license_version ?? ''}`.trim();

  return {
    src: result.width > MAX_ORIGINAL_WIDTH && result.thumbnail ? result.thumbnail : result.url,
    width: result.width,
    height: result.height,
    credit: (result.creator ?? '').trim(),
    license,
    link: result.foreign_landing_url,
    text: [result.title ?? '', ...(result.tags ?? []).map((tag) => tag.name ?? '')].join(' '),
  };
}

type CommonsPage = {
  title?: string;
  imageinfo?: {
    thumburl?: string;
    thumbwidth?: number;
    thumbheight?: number;
    descriptionurl?: string;
    extmetadata?: Record<string, { value?: string } | undefined>;
  }[];
};

/** Wikimedia Commons page -> candidate, using the THUMBNAIL_WIDTH thumbnail the query asked for. */
export function fromCommons(page: CommonsPage): Candidate | null {
  const image = page.imageinfo?.[0];
  if (!image?.thumburl || !image.thumbwidth || !image.thumbheight || !image.descriptionurl) return null;

  const metadata = image.extmetadata ?? {};

  return {
    src: image.thumburl,
    width: image.thumbwidth,
    height: image.thumbheight,
    credit: stripTags(metadata.Artist?.value ?? ''),
    license: stripTags(metadata.LicenseShortName?.value ?? ''),
    link: image.descriptionurl,
    text: [(page.title ?? '').replace(/^File:/, ''), stripTags(metadata.ImageDescription?.value ?? '')].join(' '),
  };
}

async function getJson(url: string, timeoutMs = STEP_MS): Promise<unknown> {
  const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(timeoutMs) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function searchOpenverse(query: string): Promise<Candidate[]> {
  const url = new URL('https://api.openverse.org/v1/images/');
  url.search = new URLSearchParams({
    q: query,
    page_size: String(OPENVERSE_PAGE_SIZE),
    mature: 'false',
    license_type: 'commercial', // no NC/ND: the app is a product
  }).toString();
  const data = (await getJson(url.toString(), OPENVERSE_MS)) as { results?: OpenverseResult[] };
  return (data.results ?? []).flatMap((result) => fromOpenverse(result) ?? []);
}

async function searchCommons(query: string): Promise<Candidate[]> {
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  url.search = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrnamespace: COMMONS_FILE_NAMESPACE,
    gsrlimit: String(COMMONS_LIMIT),
    gsrsearch: `${query} filetype:bitmap`,
    prop: 'imageinfo',
    iiprop: 'url|size|extmetadata',
    iiurlwidth: String(THUMBNAIL_WIDTH),
  }).toString();
  const data = (await getJson(url.toString())) as {
    query?: { pages?: Record<string, CommonsPage & { index?: number }> };
  };
  const pages = Object.values(data.query?.pages ?? {}).sort(
    (first, second) => (first.index ?? 0) - (second.index ?? 0),
  );
  return pages.flatMap((page) => fromCommons(page) ?? []);
}

/** The file answers and is an image: a dead link must not leave an empty frame on the page. */
async function loads(src: string): Promise<boolean> {
  try {
    const response = await fetch(src, {
      method: 'HEAD',
      headers: { 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(STEP_MS),
    });
    return response.ok && (response.headers.get('content-type') ?? '').startsWith('image/');
  } catch (error) {
    console.warn('[photo] file check failed:', String(error).slice(0, LOG_PREVIEW));
    return false;
  }
}

/** Best matching photo that loads, or null. Never throws: a missing photo is a normal outcome.
 *  Both sources are asked at once (Openverse sometimes times out, Commons is quick); on equal match Openverse wins. */
export async function findPhoto(query: string): Promise<Photo | null> {
  const sources = [
    ['openverse', searchOpenverse],
    ['commons', searchCommons],
  ] as const;
  const settled = await Promise.allSettled(sources.map(([, search]) => search(query)));
  const candidates = settled.flatMap((outcome, sourceIndex) => {
    if (outcome.status === 'fulfilled') return outcome.value;
    console.warn(`[photo] ${sources[sourceIndex]![0]} search failed:`, String(outcome.reason).slice(0, LOG_PREVIEW));
    return [];
  });

  // The best few are checked one by one; the first file that loads wins.
  for (const candidate of rank(candidates, query).slice(0, CANDIDATES_TO_CHECK)) {
    if (await loads(candidate.src)) {
      const { src, width, height, credit, license, link } = candidate;
      return { src, width, height, credit, license, link };
    }
  }

  return null;
}
