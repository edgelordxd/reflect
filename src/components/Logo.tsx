'use client';
import { useRef } from 'react';

/* The logo: left half solid, right half a living glass copy of it.
   Under the glass the same colours flow, magnified and blurred (that reads as refraction), a highlight
   travels along its edge, and the lens follows the finger or cursor a little. Everything is transform and
   opacity on a few layers, so it stays smooth in iOS Safari; reduced motion freezes it (app.css). */
export function Logo({ size = 48, busy = false }: { size?: number; busy?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    ref.current!.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    ref.current!.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const leave = () => {
    ref.current?.style.setProperty('--px', '0');
    ref.current?.style.setProperty('--py', '0');
  };
  return (
    <div ref={ref} className={`logo${busy ? ' busy' : ''}`} style={{ '--s': `${size}px` } as React.CSSProperties} onPointerMove={move} onPointerLeave={leave} aria-hidden="true">
      <div className="logo-flow" />
      <div className="logo-glass">
        <div className="logo-flow lens" />
        <span className="logo-frost" />
      </div>
      <div className="logo-edge">
        <span />
      </div>
      <span className="logo-left" />
    </div>
  );
}
