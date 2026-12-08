/* Vector geometry of the logo's right half, so the animated half is as sharp as the solid left half at any zoom.
   The right half is the head and shoulders shape cut by four thin waves, with every corner rounded (radius 2),
   as in scripts/gen-wave-rounded.py. Rounding a shape's corners by r = shrink by r, then grow by r. Here:
   1. take the shape shrunk by 2 (outline grown by 5 instead of 7) and the wave cuts grown by 2 (half width 1.4 + 2);
   2. cut the shrunk shape into pieces between the grown waves (plain polygon clipping, no filters);
   3. the caller draws each piece with fill + a 4 px round-joined stroke, which grows it back by 2 exactly. */
import {
  ARC_STEPS,
  BODY_BOTTOM_Y,
  BODY_EDGE_Y,
  BODY_ELLIPSE,
  BODY_RIGHT_X,
  BUMP_WIDTH,
  CROSSING_STEPS,
  CUT,
  EDGE,
  GROW_STEPS,
  HEAD_EDGE_Y,
  HEAD_ELLIPSE,
  ROUND,
  SPLIT_X,
  WAVES,
  X_END,
  X_START,
  X_STEP,
} from './constants/logo-shape';

type Point = [x: number, y: number];

/** One wave cut: its resting height y0, the peak amplitude, and the x of the peak. */
export type Wave = [y0: number, amp: number, xp: number];

/** Convex hull (monotone chain): the smallest convex polygon around the points. */
function convexHull(points: Point[]): Point[] {
  const sorted = [...points].sort((first, second) => first[0] - second[0] || first[1] - second[1]);
  const turn = (origin: Point, first: Point, second: Point) =>
    (first[0] - origin[0]) * (second[1] - origin[1]) - (first[1] - origin[1]) * (second[0] - origin[0]);

  const halfHull = (list: Point[]) => {
    const stack: Point[] = [];
    for (const point of list) {
      while (stack.length >= 2 && turn(stack[stack.length - 2] as Point, stack[stack.length - 1] as Point, point) <= 0)
        stack.pop();
      stack.push(point);
    }
    stack.pop();
    return stack;
  };

  return [...halfHull(sorted), ...halfHull(sorted.reverse())];
}

/** A convex shape grown by radius: the hull of a small circle around each of its boundary points. */
function grow(boundary: Point[], radius: number): Point[] {
  const points: Point[] = [];
  for (const [x, y] of boundary)
    for (let step = 0; step < GROW_STEPS; step++) {
      const angle = (step / GROW_STEPS) * Math.PI * 2;
      points.push([x + radius * Math.cos(angle), y + radius * Math.sin(angle)]);
    }
  return convexHull(points);
}

/** Points of an ellipse (centre cx, cy; radii rx, ry), only those that keep() accepts. */
function arc(cx: number, cy: number, rx: number, ry: number, keep: (point: Point) => boolean): Point[] {
  const points: Point[] = [];
  for (let step = 0; step < ARC_STEPS; step++) {
    const angle = (step / ARC_STEPS) * Math.PI * 2;
    const point: Point = [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)];
    if (keep(point)) points.push(point);
  }
  return points;
}

// The right half before its outline radius (sizes in constants/logo-shape.ts).
const inset = EDGE - ROUND;
const { cx: headX, cy: headY, rx: headRadiusX, ry: headRadiusY } = HEAD_ELLIPSE;
const { cx: bodyX, cy: bodyY, rx: bodyRadiusX, ry: bodyRadiusY } = BODY_ELLIPSE;
const HEAD = grow(
  [
    ...arc(headX, headY, headRadiusX, headRadiusY, (point) => point[0] >= SPLIT_X),
    [SPLIT_X, HEAD_EDGE_Y[0]],
    [SPLIT_X, HEAD_EDGE_Y[1]],
  ],
  inset,
);
const BODY = grow(
  [
    ...arc(bodyX, bodyY, bodyRadiusX, bodyRadiusY, (point) => point[0] >= SPLIT_X && point[1] <= BODY_BOTTOM_Y),
    [SPLIT_X, BODY_EDGE_Y],
    [SPLIT_X, BODY_BOTTOM_Y],
    [BODY_RIGHT_X, BODY_BOTTOM_Y],
  ],
  inset,
);

/**
 * A wave's two edges, grown by ROUND, sampled as y over x. The wave is a Gaussian bump; each edge is offset from the
 * centre line along its normal, so the cut keeps the same width on the slopes.
 */
function waveEdges([y0, amp, xp]: Wave, shift: number, peakScale: number, halfWidth: number) {
  const top: Point[] = [];
  const bottom: Point[] = [];

  for (let x = X_START; x <= X_END; x += X_STEP) {
    const bump = amp * peakScale * Math.exp(-(((x - xp - shift) / BUMP_WIDTH) ** 2));
    const y = y0 - bump;
    const slope = (bump * 2 * (x - xp - shift)) / BUMP_WIDTH ** 2;
    const length = Math.hypot(slope, 1);
    const normalX = -slope / length;
    const normalY = 1 / length;

    top.push([x - normalX * halfWidth, y - normalY * halfWidth]);
    bottom.push([x + normalX * halfWidth, y + normalY * halfWidth]);
  }

  return { top, bottom };
}

/** The curve's y at x, interpolated between its two nearest samples (binary search; the curve is sorted by x). */
function yAt(curve: Point[], x: number): number {
  const first = curve[0] as Point;
  const last = curve[curve.length - 1] as Point;
  if (x <= first[0]) return first[1];
  if (x >= last[0]) return last[1];

  let low = 0;
  let high = curve.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if ((curve[middle] as Point)[0] <= x) low = middle;
    else high = middle;
  }

  const before = curve[low] as Point;
  const after = curve[high] as Point;
  return before[1] + ((after[1] - before[1]) * (x - before[0])) / (after[0] - before[0] || 1);
}

/**
 * Keeps the part of a convex polygon above (side -1: y <= curve) or below (side 1: y >= curve) a curve.
 * Where the polygon's edge leaves the kept side and comes back, the result follows the curve between the two points.
 */
function clip(polygon: Point[], curve: Point[], side: 1 | -1): Point[] {
  const isKept = (point: Point) => side * (point[1] - yAt(curve, point[0])) >= 0;

  // Start on a kept point, so every exit is followed by its entry.
  const start = polygon.findIndex(isKept);
  if (start < 0) return [];
  const ring = [...polygon.slice(start), ...polygon.slice(0, start)];

  /** Where the segment from a kept point to a dropped one crosses the curve (CROSSING_STEPS bisection steps). */
  const crossing = (keptPoint: Point, droppedPoint: Point): Point => {
    let low = 0;
    let high = 1;
    for (let step = 0; step < CROSSING_STEPS; step++) {
      const fraction = (low + high) / 2;
      const point: Point = [
        keptPoint[0] + (droppedPoint[0] - keptPoint[0]) * fraction,
        keptPoint[1] + (droppedPoint[1] - keptPoint[1]) * fraction,
      ];
      if (isKept(point)) low = fraction;
      else high = fraction;
    }
    return [
      keptPoint[0] + (droppedPoint[0] - keptPoint[0]) * low,
      keptPoint[1] + (droppedPoint[1] - keptPoint[1]) * low,
    ];
  };

  const result: Point[] = [];
  let exit: Point | null = null;

  for (let index = 0; index < ring.length; index++) {
    const from = ring[index] as Point;
    const to = ring[(index + 1) % ring.length] as Point;
    const fromKept = isKept(from);
    const toKept = isKept(to);

    if (fromKept) result.push(from);

    if (fromKept && !toKept) {
      exit = crossing(from, to);
      result.push(exit);
    } else if (!fromKept && toKept && exit) {
      // Back on the kept side: follow the curve from the exit to this entry.
      const entry = crossing(to, from);
      const left = Math.min(exit[0], entry[0]);
      const right = Math.max(exit[0], entry[0]);
      const between = curve.filter((point) => point[0] > left && point[0] < right); // sorted by x
      result.push(...(entry[0] < exit[0] ? between.reverse() : between));
      result.push(entry);
      exit = null;
    }
  }

  return result;
}

/** A polygon as SVG path data, or '' when it has collapsed. */
function toPathData(polygon: Point[]) {
  if (polygon.length < 3) return '';
  return `M${polygon.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`;
}

/**
 * The six pieces of the right half (3 head, 3 shoulders), shrunk by ROUND, as one SVG path.
 * Draw it with fill and stroke-width 2 * ROUND, stroke-linejoin round.
 * shift moves the wave peaks sideways; peakScale makes them taller (above 1) or flatter (below 1).
 */
export function rightHalf(shift = 0, peakScale = 1): string {
  const halfWidth = CUT / 2 + ROUND;
  const [headTop, headBottom, bodyTop, bodyBottom] = WAVES.map((wave) => waveEdges(wave, shift, peakScale, halfWidth));
  if (!headTop || !headBottom || !bodyTop || !bodyBottom) return '';

  const pieces = [
    clip(HEAD, headTop.top, -1),
    clip(clip(HEAD, headTop.bottom, 1), headBottom.top, -1),
    clip(HEAD, headBottom.bottom, 1),
    clip(BODY, bodyTop.top, -1),
    clip(clip(BODY, bodyTop.bottom, 1), bodyBottom.top, -1),
    clip(BODY, bodyBottom.bottom, 1),
  ];

  return pieces.map(toPathData).join('');
}
