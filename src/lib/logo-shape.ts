/* Vector geometry of the logo's right half, so the animated half is as sharp as the solid left half at any zoom.
   The right half is the head and shoulders shape cut by four thin waves, with every corner rounded (radius 2),
   as in scripts/gen-wave-rounded.py. Rounding a shape's corners by r = shrink by r, then grow by r. Here:
   1. take the shape shrunk by 2 (outline grown by 5 instead of 7) and the wave cuts grown by 2 (half width 1.4 + 2);
   2. cut the shrunk shape into pieces between the grown waves (plain polygon clipping, no filters);
   3. the caller draws each piece with fill + a 4 px round-joined stroke, which grows it back by 2 exactly. */

type P = [number, number];

export type Wave = [y0: number, amp: number, xp: number];
export const WAVES: Wave[] = [
  [68, 6, 124],
  [94, 10, 136],
  [154, 6, 124],
  [177, 10, 136],
];
export const CUT = 2.8;
export const ROUND = 2;
const EDGE = 7; // outline radius of the shape, as the left half's 14 px stroke
const X0 = 100;
const X1 = 200;
const STEP = 0.5;

function hull(pts: P[]): P[] {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: P[]) => {
    const h: P[] = [];
    for (const p of list) {
      while (h.length >= 2 && cross(h[h.length - 2] as P, h[h.length - 1] as P, p) <= 0) h.pop();
      h.push(p);
    }
    h.pop();
    return h;
  };
  return [...half(s), ...half(s.reverse())];
}

// A convex shape grown by r: the hull of a small circle around each of its boundary points.
function grow(boundary: P[], r: number): P[] {
  const pts: P[] = [];
  for (const [x, y] of boundary)
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]);
    }
  return hull(pts);
}

function arc(cx: number, cy: number, rx: number, ry: number, keep: (p: P) => boolean): P[] {
  const pts: P[] = [];
  for (let i = 0; i < 720; i++) {
    const a = (i / 720) * Math.PI * 2;
    const p: P = [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
    if (keep(p)) pts.push(p);
  }
  return pts;
}

// The right half before its outline radius: head = circle (112, 79) r30 right of x 119; shoulders = ellipse (110, 190)
// 59 x 55 right of x 119 and above y 183. Mirror of HALF in Logo.tsx.
const inset = EDGE - ROUND;
const HEAD = grow([...arc(112, 79, 30, 30, (p) => p[0] >= 119), [119, 49.83], [119, 108.17]], inset);
const BODY = grow(
  [...arc(110, 190, 59, 55, (p) => p[0] >= 119 && p[1] <= 183), [119, 135.64], [119, 183], [168.52, 183]],
  inset,
);

// A wave's two edges, grown by ROUND, sampled as y over x.
function edges([y0, amp, xp]: Wave, dx: number, k: number, half: number) {
  const top: P[] = [];
  const bottom: P[] = [];
  for (let x = X0; x <= X1; x += STEP) {
    const e = amp * k * Math.exp(-(((x - xp - dx) / 14) ** 2));
    const y = y0 - e;
    const slope = (e * 2 * (x - xp - dx)) / 196;
    const len = Math.hypot(slope, 1);
    const nx = -slope / len;
    const ny = 1 / len;
    top.push([x - nx * half, y - ny * half]);
    bottom.push([x + nx * half, y + ny * half]);
  }
  return { top, bottom };
}

function yAt(curve: P[], x: number): number {
  const first = curve[0] as P;
  const last = curve[curve.length - 1] as P;
  if (x <= first[0]) return first[1];
  if (x >= last[0]) return last[1];
  let lo = 0;
  let hi = curve.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if ((curve[mid] as P)[0] <= x) lo = mid;
    else hi = mid;
  }
  const a = curve[lo] as P;
  const b = curve[hi] as P;
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1);
}

// Keep the part of a convex polygon above (side -1: y <= curve) or below (side 1: y >= curve) a curve.
// Where the polygon's edge leaves the kept side and comes back, the result follows the curve between the two points.
function clip(poly: P[], curve: P[], side: 1 | -1): P[] {
  const inside = (p: P) => side * (p[1] - yAt(curve, p[0])) >= 0;
  const start = poly.findIndex(inside);
  if (start < 0) return [];
  const ring = [...poly.slice(start), ...poly.slice(0, start)];
  const out: P[] = [];
  let exit: P | null = null;
  const cross = (a: P, b: P): P => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 30; i++) {
      const t = (lo + hi) / 2;
      const p: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      if (inside(p)) lo = t;
      else hi = t;
    }
    return [a[0] + (b[0] - a[0]) * lo, a[1] + (b[1] - a[1]) * lo];
  };
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i] as P;
    const b = ring[(i + 1) % ring.length] as P;
    const ia = inside(a);
    const ib = inside(b);
    if (ia) out.push(a);
    if (ia && !ib) {
      exit = cross(a, b);
      out.push(exit);
    } else if (!ia && ib && exit) {
      const entry = cross(b, a);
      const lo = Math.min(exit[0], entry[0]);
      const hi = Math.max(exit[0], entry[0]);
      const between = curve.filter((p) => p[0] > lo && p[0] < hi); // sorted by x
      out.push(...(entry[0] < exit[0] ? between.reverse() : between));
      out.push(entry);
      exit = null;
    }
  }
  return out;
}

function d(poly: P[]) {
  return poly.length < 3 ? '' : `M${poly.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`;
}

// The six pieces of the right half (3 head, 3 shoulders), shrunk by ROUND, as one SVG path.
// Draw it with fill and stroke-width 2 * ROUND, stroke-linejoin round.
export function rightHalf(dx = 0, k = 1): string {
  const half = CUT / 2 + ROUND;
  const [w0, w1, w2, w3] = WAVES.map((w) => edges(w, dx, k, half));
  if (!w0 || !w1 || !w2 || !w3) return '';
  const pieces = [
    clip(HEAD, w0.top, -1),
    clip(clip(HEAD, w0.bottom, 1), w1.top, -1),
    clip(HEAD, w1.bottom, 1),
    clip(BODY, w2.top, -1),
    clip(clip(BODY, w2.bottom, 1), w3.top, -1),
    clip(BODY, w3.bottom, 1),
  ];
  return pieces.map(d).join('');
}
