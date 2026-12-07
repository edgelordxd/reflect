'use client';
import { useEffect, useRef } from 'react';
import { APP_NAME, TAGLINE } from '@/lib/brand';
import { Logo } from './Logo';

/**
 * First visit only. The large logo, name and tagline appear centred in a column; after a pause the logo and
 * the name glide (and shrink) onto their places in the header, the tagline fades away, and the header takes over.
 * The layout script sets html[data-intro] before paint, so the home screen starts hidden; reduced motion skips it.
 */
export function Intro({ target, onDone }: { target: React.RefObject<HTMLElement | null>; onDone: () => void }) {
  const logo = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const sub = useRef<HTMLParagraphElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hdr = target.current;
    const [wrap, l, t, s] = [box.current, logo.current, title.current, sub.current];
    if (!hdr || !wrap || !l || !t || !s) return;
    const toL = hdr.querySelector('.logo')?.getBoundingClientRect();
    const toT = hdr.querySelector('h1')?.getBoundingClientRect();
    if (!toL || !toT) return;

    // Move element a onto rect b: translate the top-left corner, scale by height.
    const fly = (a: HTMLElement, b: DOMRect) => {
      const r = a.getBoundingClientRect();
      return `translate(${b.left - r.left}px, ${b.top - r.top}px) scale(${b.height / r.height})`;
    };
    const FADE = 450,
      HOLD = 1300,
      MOVE = 900;
    const total = HOLD + MOVE + 140;
    const at = (ms: number) => ms / total;
    const glide = 'cubic-bezier(.65,0,.25,1)';

    const anims = [
      wrap.animate(
        [
          { opacity: 0, transform: 'scale(.96)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: FADE,
          easing: 'cubic-bezier(.2,.7,.2,1)',
          fill: 'both',
        },
      ),
      l.animate([{ transform: 'none', offset: at(HOLD), easing: glide }, { transform: fly(l, toL) }], {
        duration: HOLD + MOVE,
        fill: 'both',
      }),
      // the name follows the logo a beat later, so their paths never cross
      t.animate([{ transform: 'none', offset: at(HOLD + 140), easing: glide }, { transform: fly(t, toT) }], {
        duration: total,
        fill: 'both',
      }),
      s.animate(
        [
          { opacity: 1, transform: 'none', offset: at(HOLD) },
          { opacity: 0, transform: 'translateY(-6px)', offset: at(HOLD + MOVE * 0.45) },
          { opacity: 0, transform: 'translateY(-6px)' },
        ],
        { duration: total, fill: 'both' },
      ),
    ];
    const main = anims[2]!; // the name lands last
    main.onfinish = onDone;
    return () => anims.forEach((a) => a.cancel());
  }, [target, onDone]);

  return (
    <div className="intro" aria-hidden="true">
      <div ref={box} className="intro-box">
        <div ref={logo} className="intro-logo">
          <Logo size={112} />
        </div>
        <h1 ref={title}>{APP_NAME}</h1>
        <p ref={sub} className="sub">
          {TAGLINE}
        </p>
      </div>
    </div>
  );
}
