/* Constants shared by the client and the server. Kept apart from limit.ts, which reads server env. */

/** The longest request ("what do you want to learn?"), in characters. */
export const MAX_REQUEST = 300;

/** The longest typed answer to a question, in characters. */
export const MAX_ANSWER = 200;

/** Answers from the client, trimmed: up to 5 first questions + 3 follow-ups + 1 "change" note. */
export const MAX_ANSWERS = 9;

/** A fallback topic is the request cut to this many characters. */
export const MAX_TOPIC = 60;

/** Unclear or refused requests: at most this many suggestions to tap. */
export const MAX_SUGGESTIONS = 3;

/** How much of an error goes to the log: enough to recognise it, never a whole payload. */
export const LOG_PREVIEW = 80;

/** One hour: the rate limit window. */
export const HOUR_MS = 60 * 60 * 1000;
