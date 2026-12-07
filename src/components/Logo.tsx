'use client';
import { useEffect, useRef } from 'react';
import { ROUND, rightHalf } from '@/lib/logo-shape';

/* The logo: left half solid; the right half is the same shape cut by four thin waves (2 in the head, 2 in the shoulders).
   The waves breathe together: peaks rise and fall and drift a little, softly.
   The right half is plain vector geometry rebuilt each frame (src/lib/logo-shape.ts), so it is as sharp as the left half
   at any size; no mask or filter. Reduced motion and calm mode show the still icon. */

// left half (gap 4, corners r7 via the stroke); the right half is its mirror
const HALF = 'M101 49.83 A30 30 0 0 0 101 108.17 Z M101 183 L101 135.64 A59 55 0 0 0 51.48 183 Z';
const STILL = rightHalf();

export function Logo({ size = 48, busy = false }: { size?: number; busy?: boolean }) {
  const right = useRef<SVGPathElement>(null);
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
      right.current?.setAttribute('d', rightHalf(dx, k));
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (still()) {
        right.current?.setAttribute('d', STILL);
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
        <path d={HALF} fill="#141414" stroke="#141414" strokeWidth="14" strokeLinejoin="round" />
        {/* pieces shrunk by ROUND; the round-joined stroke grows them back, rounding every corner */}
        <path ref={right} d={STILL} fill="#141414" stroke="#141414" strokeWidth={ROUND * 2} strokeLinejoin="round" />
      </svg>
    </div>
  );
}
