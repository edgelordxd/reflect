import { rightHalf } from '@/lib/logo-shape';

/** Left half (gap 4, corners r7 via the stroke); the right half is its mirror. */
export const LEFT_HALF = 'M101 49.83 A30 30 0 0 0 101 108.17 Z M101 183 L101 135.64 A59 55 0 0 0 51.48 183 Z';

/** One full breath of the wave peaks, in seconds. */
export const BREATH_SECONDS = 4;

/** A long pause between frames (a background tab) is counted as this much, so the waves never jump. */
export const MAX_FRAME_MS = 64;

/** The right half in its resting shape: shown on the first paint and whenever motion is off. */
export const STILL_RIGHT_HALF = rightHalf();

/** The logo's ink: near-black, the same as the app icon. */
export const LOGO_INK = '#141414';

/** The left half's stroke: 7px each side rounds its corners to r7. */
export const LEFT_STROKE = 14;
