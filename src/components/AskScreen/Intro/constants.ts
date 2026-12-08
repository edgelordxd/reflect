/** The two ends of the dissolve: blurred and slightly small, then sharp at full size. */
export const HIDDEN = { opacity: 0, filter: 'blur(10px)', transform: 'scale(.97)' };
export const SHOWN = { opacity: 1, filter: 'blur(0)', transform: 'none' };

/** The whole intro: dissolve in, hold, dissolve out. */
export const DURATION_MS = 2400;

/** Where in the intro the dissolve-in ends and the dissolve-out starts (0-1 of DURATION_MS). */
export const SHOWN_FROM = 0.27;
export const SHOWN_UNTIL = 0.67;
