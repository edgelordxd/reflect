'use client';
import { useEffect, useId, useRef } from 'react';

/* The logo: left half solid; the right half is the same shape cut by four thin waves (2 in the head, 2 in the shoulders).
   The waves breathe together: peaks rise and fall and drift a little, softly.
   A small blur + alpha threshold filter keeps every corner where a wave meets the edge rounded, as in the app icon.
   Reduced motion and calm mode show the still icon. Geometry matches scripts/gen-wave-rounded.py. */

// left half (gap 4, corners r7 via the stroke); the right half is its mirror
const HALF = 'M101 49.83 A30 30 0 0 0 101 108.17 Z M101 183 L101 135.64 A59 55 0 0 0 51.48 183 Z';
// base y, peak height, peak x
const WAVES: [number, number, number][] = [
  [68, 6, 124],
  [94, 10, 136],
  [154, 6, 124],
  [177, 10, 136],
];
const CUT = 2.8;

function wave([y0, amp, xp]: [number, number, number], dx = 0, k = 1) {
  let d = '';
  for (let x = 109; x <= 194; x += 1.5) {
    const y = y0 - amp * k * Math.exp(-(((x - xp - dx) / 14) ** 2));
    d += `${d ? 'L' : 'M'}${x} ${y.toFixed(2)}`;
  }
  return d;
}

export function Logo({ size = 48, busy = false }: { size?: number; busy?: boolean }) {
  const id = useId().replace(/:/g, '');
  const paths = useRef<(SVGPathElement | null)[]>([]);
  useEffect(() => {
    // Still: reduced motion, or calm mode (html[data-bg='still'], menu switch) — then the waves rest in their base shape.
    const root = document.documentElement;
    const still = () =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      root.dataset.motion === 'reduce' ||
      root.dataset.bg === 'still';
    // All four waves move together: one breath of the peaks (4 s) and a gentle sideways flow, the same pace always.
    let raf = 0,
      last = performance.now(),
      phase = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      phase += (dt * (Math.PI * 2)) / 4; // 4 s cycle
      const k = 1 + Math.sin(phase) * 0.4; // same peak height change for every line
      const dx = Math.sin(phase * 0.5) * 8; // same slow sideways drift
      WAVES.forEach((w, i) => paths.current[i]?.setAttribute('d', wave(w, dx, k)));
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (still()) {
        WAVES.forEach((w, i) => paths.current[i]?.setAttribute('d', wave(w)));
        return;
      }
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    start();
    document.addEventListener('visibilitychange', start);
    const mo = new MutationObserver(start);
    mo.observe(root, { attributes: true, attributeFilter: ['data-bg', 'data-motion'] });
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', start);
      mo.disconnect();
    };
  }, []);

  return (
    <div
      className={`logo${busy ? ' busy' : ''}`}
      style={{ '--s': `${size}px` } as React.CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="44 41 132 150">
        <defs>
          <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="220" height="220">
            <path
              d={HALF}
              transform="translate(220 0) scale(-1 1)"
              fill="#fff"
              stroke="#fff"
              strokeWidth="14"
              strokeLinejoin="round"
            />
            <g fill="none" stroke="#000" strokeWidth={CUT} strokeLinecap="round">
              {WAVES.map((w, i) => (
                <path
                  key={i}
                  ref={(el) => {
                    paths.current[i] = el;
                  }}
                  d={wave(w)}
                />
              ))}
            </g>
          </mask>
          <filter
            id={`r${id}`}
            x="0"
            y="0"
            width="220"
            height="220"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="1" />
            <feColorMatrix values="0 0 0 0 0.078  0 0 0 0 0.078  0 0 0 0 0.078  0 0 0 24 -11" />
          </filter>
        </defs>
        <path d={HALF} fill="#141414" stroke="#141414" strokeWidth="14" strokeLinejoin="round" />
        <g filter={size >= 80 ? `url(#r${id})` : undefined}>
          {/* at small sizes the rounding is under a pixel, and the filter speckles */}
          <rect x="100" y="20" width="100" height="190" fill="#141414" mask={`url(#m${id})`} />
        </g>
      </svg>
    </div>
  );
}
