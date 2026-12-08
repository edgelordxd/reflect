/** The longest photo query kept, in characters (the model writes 1-3 English words). */
export const MAX_QUERY = 60;

/** A shorter query finds nothing useful. */
export const MIN_QUERY = 2;

/** Photo searches one IP may make in an hour (a guide has a few photos). */
export const PHOTOS_PER_HOUR = 120;

/** CDN cache, in seconds: a found photo for a week, a miss for a day only (the sources grow). */
export const DAY_SECONDS = 86400;
export const FOUND_MAX_AGE = 7 * DAY_SECONDS;
export const MISS_MAX_AGE = DAY_SECONDS;
