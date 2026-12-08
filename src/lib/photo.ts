/* Real photos for guide blocks: the model writes a short English search query, this code finds an openly licensed
   photo for it. Openverse (Flickr, Wikimedia and others) and Wikimedia Commons, neither needs a key. A photo is used only
   if its title or tags name what was asked and the file really loads; otherwise there is no photo and the block hides. */

export type Photo = {
  src: string;
  width: number;
  height: number;
  /** Author as the source gives it, plain text. */
  credit: string;
  /** e.g. "CC BY 2.0", "CC0", "Public domain". */
  license: string;
  /** The photo's page at the source: credit and licence terms live there. */
  link: string;
};

/** A found photo before the load check. text is what the match is scored on (title, tags, description). */
export type Candidate = Photo & { text: string };

const STOP = new Set(['the', 'and', 'for', 'with', 'from', 'into', 'of', 'a', 'an', 'in', 'on', 'to']);

/** Query words that carry meaning, cut to a short stem so "wrenches" matches "wrench" and "proofing" "proof". */
export function queryStems(query: string): string[] {
  return [
    ...new Set(
      query
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length > 2 && !STOP.has(w))
        .map((w) => w.slice(0, 5)),
    ),
  ];
}

/** How many query stems the candidate's text contains. */
export function score(c: Pick<Candidate, 'text'>, stems: string[]): number {
  const text = c.text.toLowerCase();
  return stems.filter((s) => text.includes(s)).length;
}

/** Usable on a phone: not a thin strip, big enough to stay sharp at 390 px wide. */
const fits = (c: Candidate) =>
  c.width >= 400 && c.height >= 250 && c.width / c.height <= 2.2 && c.width / c.height >= 0.6;

/** Candidates that name at least half of what was asked (all of it for one or two words), best first. */
export function rank(cands: Candidate[], query: string): Candidate[] {
  const stems = queryStems(query);
  if (!stems.length) return [];
  const need = stems.length <= 2 ? stems.length : Math.ceil(stems.length / 2);
  return cands
    .filter(fits)
    .map((c, i) => ({ c, s: score(c, stems), i }))
    .filter((x) => x.s >= need)
    .sort((a, b) => b.s - a.s || a.i - b.i) // ties keep the source's own relevance order
    .map((x) => x.c);
}

const stripTags = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

type OvResult = {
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
export function fromOpenverse(r: OvResult): Candidate | null {
  if (!r.url || !r.width || !r.height || !r.foreign_landing_url) return null;
  const lic = (r.license ?? '').toLowerCase();
  const license =
    lic === 'cc0'
      ? 'CC0'
      : lic === 'pdm'
        ? 'Public domain'
        : `CC ${lic.toUpperCase()} ${r.license_version ?? ''}`.trim();
  return {
    src: r.width > 1600 && r.thumbnail ? r.thumbnail : r.url,
    width: r.width,
    height: r.height,
    credit: (r.creator ?? '').trim(),
    license,
    link: r.foreign_landing_url,
    text: [r.title ?? '', ...(r.tags ?? []).map((t) => t.name ?? '')].join(' '),
  };
}

type WmPage = {
  title?: string;
  imageinfo?: {
    thumburl?: string;
    thumbwidth?: number;
    thumbheight?: number;
    descriptionurl?: string;
    extmetadata?: Record<string, { value?: string } | undefined>;
  }[];
};

/** Wikimedia Commons page -> candidate, using the 800 px thumbnail the query asked for. */
export function fromCommons(p: WmPage): Candidate | null {
  const ii = p.imageinfo?.[0];
  if (!ii?.thumburl || !ii.thumbwidth || !ii.thumbheight || !ii.descriptionurl) return null;
  const m = ii.extmetadata ?? {};
  return {
    src: ii.thumburl,
    width: ii.thumbwidth,
    height: ii.thumbheight,
    credit: stripTags(m.Artist?.value ?? ''),
    license: stripTags(m.LicenseShortName?.value ?? ''),
    link: ii.descriptionurl,
    text: [(p.title ?? '').replace(/^File:/, ''), stripTags(m.ImageDescription?.value ?? '')].join(' '),
  };
}

// Wikimedia asks every client for a User-Agent naming the app; no personal details.
const UA = 'reflect-demo/0.1 (https://reflect-kohl.vercel.app)';
const STEP_MS = 4000;
/** Openverse often does not answer Vercel's servers in time; Commons covers it, so it gets less time to keep photos quick. */
const OPENVERSE_MS = 2000;

async function getJson(url: string, timeoutMs = STEP_MS): Promise<unknown> {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function searchOpenverse(query: string): Promise<Candidate[]> {
  const u = new URL('https://api.openverse.org/v1/images/');
  u.search = new URLSearchParams({
    q: query,
    page_size: '12',
    mature: 'false',
    license_type: 'commercial', // no NC/ND: the app is a product
  }).toString();
  const data = (await getJson(u.toString(), OPENVERSE_MS)) as { results?: OvResult[] };
  return (data.results ?? []).flatMap((r) => fromOpenverse(r) ?? []);
}

async function searchCommons(query: string): Promise<Candidate[]> {
  const u = new URL('https://commons.wikimedia.org/w/api.php');
  u.search = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrnamespace: '6',
    gsrlimit: '10',
    gsrsearch: `${query} filetype:bitmap`,
    prop: 'imageinfo',
    iiprop: 'url|size|extmetadata',
    iiurlwidth: '800',
  }).toString();
  const data = (await getJson(u.toString())) as { query?: { pages?: Record<string, WmPage & { index?: number }> } };
  const pages = Object.values(data.query?.pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  return pages.flatMap((p) => fromCommons(p) ?? []);
}

/** The file answers and is an image: a dead link must not leave an empty frame on the page. */
async function loads(src: string): Promise<boolean> {
  try {
    const res = await fetch(src, {
      method: 'HEAD',
      headers: { 'User-Agent': UA },
      signal: AbortSignal.timeout(STEP_MS),
    });
    return res.ok && (res.headers.get('content-type') ?? '').startsWith('image/');
  } catch (err) {
    console.warn('[photo] file check failed:', String(err).slice(0, 80));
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
  const all = settled.flatMap((r, i) => {
    if (r.status === 'fulfilled') return r.value;
    console.warn(`[photo] ${sources[i]![0]} search failed:`, String(r.reason).slice(0, 80));
    return [];
  });
  for (const c of rank(all, query).slice(0, 3)) {
    if (await loads(c.src)) {
      return { src: c.src, width: c.width, height: c.height, credit: c.credit, license: c.license, link: c.link };
    }
  }
  return null;
}
