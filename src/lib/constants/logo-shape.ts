import type { Wave } from '../logo-shape';

/** The four wave cuts: two in the head, the same pair in the shoulders. */
export const WAVES: Wave[] = [
  [68, 6, 124],
  [94, 10, 136],
  [154, 6, 124],
  [177, 10, 136],
];

/** Width of each wave cut. */
export const CUT = 2.8;

/** Corner radius of every piece. */
export const ROUND = 2;

/** Outline radius of the shape, as the left half's 14 px stroke. */
export const EDGE = 7;

/** The x range the waves are sampled over, and the sampling step. */
export const X_START = 100;
export const X_END = 200;
export const X_STEP = 0.5;

/** How wide a wave's Gaussian bump is (its sigma-like width, in viewBox units). */
export const BUMP_WIDTH = 14;

/** Samples per full turn: the small circles that grow a shape, and the head and shoulder ellipses. */
export const GROW_STEPS = 96;
export const ARC_STEPS = 720;

/** Bisection steps when finding where an edge crosses a wave. */
export const CROSSING_STEPS = 30;

/* The right half before its outline radius: head = circle (112, 79) r30 right of x 119; shoulders = ellipse (110, 190)
   59 x 55 right of x 119 and above y 183. Mirror of LEFT_HALF in src/components/Logo/constants.ts. */
export const SPLIT_X = 119;
export const HEAD_ELLIPSE = { cx: 112, cy: 79, rx: 30, ry: 30 };
export const HEAD_EDGE_Y = [49.83, 108.17] as const;
export const BODY_ELLIPSE = { cx: 110, cy: 190, rx: 59, ry: 55 };
export const BODY_BOTTOM_Y = 183;
export const BODY_EDGE_Y = 135.64;
export const BODY_RIGHT_X = 168.52;
