/** Small words a query may have that say nothing about the picture. */
export const STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'from', 'into', 'of', 'a', 'an', 'in', 'on', 'to']);

/** Wikimedia asks every client for a User-Agent naming the app; no personal details. */
export const USER_AGENT = 'reflect-demo/0.1 (https://reflect-kohl.vercel.app)';

/** The longest wait for one search or one file check. */
export const STEP_MS = 4000;

/** Openverse often does not answer Vercel's servers in time; Commons covers it, so it gets less time to keep photos quick. */
export const OPENVERSE_MS = 2000;

/** Query words shorter than this carry no meaning ("of", "to"); the rest are cut to a stem of STEM_LENGTH. */
export const MIN_WORD_LENGTH = 3;
export const STEM_LENGTH = 5;

/** Usable on a phone: big enough to stay sharp at 390 px wide, and not a thin strip. */
export const MIN_WIDTH = 400;
export const MIN_HEIGHT = 250;
export const MIN_ASPECT_RATIO = 0.6;
export const MAX_ASPECT_RATIO = 2.2;

/** Openverse originals wider than this are swapped for its own thumbnail. */
export const MAX_ORIGINAL_WIDTH = 1600;

/** Results asked of each source, and the Commons thumbnail width. */
export const OPENVERSE_PAGE_SIZE = 12;
export const COMMONS_LIMIT = 10;
export const THUMBNAIL_WIDTH = 800;

/** Namespace 6 on Wikimedia is "File:" pages. */
export const COMMONS_FILE_NAMESPACE = '6';

/** The best this many candidates are checked one by one; the first file that loads wins. */
export const CANDIDATES_TO_CHECK = 3;
