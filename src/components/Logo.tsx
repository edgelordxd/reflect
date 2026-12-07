'use client';
import { useEffect, useId, useRef } from 'react';

/* The logo: left half solid; the right half is the same shape cut by four thin waves (2 in the head, 2 in the shoulders).
   The waves are alive: their peaks drift and breathe slowly, and faster while a guide is being written (busy).
   A small blur + alpha threshold filter keeps every corner where a wave meets the edge rounded, as in the app icon.
   Reduced motion shows the still icon. Geometry matches scripts/gen-wave-rounded.py. */

const HALF = 'M99.50 49.83 A30 30 0 0 0 99.50 108.17 Z M99.50 183.00 L99.50 135.88 A59 55 0 0 0 51.48 183.00 Z';
// base y, peak height, peak x, phase
const WAVES: [number, number, number, number][] = [[68, 6, 124, 0], [94, 10, 136, 1.9], [154, 6, 124, 3.4], [177, 10, 136, 5.1]];
const CUT = 2.8;

function wave([y0, amp, xp]: [number, number, number, number], dx = 0, k = 1) {
  let d = '';
  for (let x = 108; x <= 194; x += 1.5) {
    const y = y0 - amp * k * Math.exp(-(((x - xp - dx) / 14) ** 2));
    d += `${d ? 'L' : 'M'}${x} ${y.toFixed(2)}`;
  }
  return d;
}

export function Logo({ size = 48, busy = false }: { size?: number; busy?: boolean }) {
  const id = useId().replace(/:/g, '');
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const busyRef = useRef(busy);
  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce';
    if (still) return;
    let raf = 0, last = performance.now(), phase = 0, energy = busyRef.current ? 1 : 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000; last = now;
      energy += ((busyRef.current ? 1 : 0) - energy) * Math.min(dt * 2, 1);   // ease between calm and busy
      phase += dt * (0.7 + energy * 1.8);                                    // radians per second
      WAVES.forEach((w, i) => {
        const dx = Math.sin(phase + w[3]) * (6 + energy * 5);
        const k = 1 + Math.sin(phase * 0.7 + w[3] * 1.3) * (0.18 + energy * 0.22);
        paths.current[i]?.setAttribute('d', wave(w, dx, k));
      });
      raf = requestAnimationFrame(tick);
    };
    const start = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    start();
    document.addEventListener('visibilitychange', start);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', start); };
  }, []);

  return (
    <div className={`logo${busy ? ' busy' : ''}`} style={{ '--s': `${size}px` } as React.CSSProperties} aria-hidden="true">
      <div className="logo-flow" />
      <svg viewBox="0 0 220 220">
        <defs>
          <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="220" height="220">
            <path d={HALF} transform="translate(220 0) scale(-1 1)" fill="#fff" stroke="#fff" strokeWidth="14" strokeLinejoin="round" />
            <g fill="none" stroke="#000" strokeWidth={CUT} strokeLinecap="round">
              {WAVES.map((w, i) => <path key={i} ref={(el) => { paths.current[i] = el; }} d={wave(w)} />)}
            </g>
          </mask>
          <filter id={`r${id}`} x="0" y="0" width="220" height="220" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="1" />
            <feColorMatrix values="0 0 0 0 0.078  0 0 0 0 0.078  0 0 0 0 0.078  0 0 0 24 -11" />
          </filter>
        </defs>
        <path d={HALF} fill="#141414" stroke="#141414" strokeWidth="14" strokeLinejoin="round" />
        <g filter={`url(#r${id})`}>
          <rect x="100" y="20" width="100" height="190" fill="#141414" mask={`url(#m${id})`} />
        </g>
      </svg>
    </div>
  );
}
