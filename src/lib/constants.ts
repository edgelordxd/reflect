/* Constants shared by the client and the server. Kept apart from limit.ts, which reads server env. */

/** The longest request ("what do you want to learn?"), in characters. */
export const MAX_REQUEST = 300;

/** The longest typed answer to a question, in characters. */
export const MAX_ANSWER = 200;

/** Answers from the client, trimmed: up to 5 first questions + 3 follow-ups + 1 "change" note. */
export const MAX_ANSWERS = 9;
