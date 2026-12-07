'use client';
import { useEffect, useRef } from 'react';
import { APP_NAME } from '@/lib/brand';
import { useT } from '@/lib/i18n';
import { Logo } from './Logo';

/**
 * First visit only. The large logo, name and tagline softly appear centred in a column, hold, and dissolve;
 * then the compact header (logo + name) appears in the corner with the same dissolve.
 * The layout script sets html[data-intro] before paint, so the home screen starts hidden; reduced motion skips it.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const { tagline } = useT();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // Soft dissolve: in, hold, out. The header then appears with the same dissolve (.dissolve-in in app.css).
    const hidden = { opacity: 0, filter: 'blur(10px)', transform: 'scale(.97)' };
    const shown = { opacity: 1, filter: 'blur(0)', transform: 'none' };
    const anim = el.animate(
      [
        { ...hidden, easing: 'cubic-bezier(.2,.7,.2,1)' },
        { ...shown, offset: 0.27 },
        { ...shown, offset: 0.67, easing: 'cubic-bezier(.4,0,.6,1)' },
        hidden,
      ],
      { duration: 2400, fill: 'both' },
    );
    anim.onfinish = onDone;
    return () => anim.cancel();
  }, [onDone]);

  return (
    <div className="intro" aria-hidden="true">
      <div ref={box} className="intro-box">
        <Logo size={112} />
        <h1>{APP_NAME}</h1>
        <p className="sub">{tagline}</p>
      </div>
    </div>
  );
}
