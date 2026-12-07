'use client';
import { useEffect, useRef, useState } from 'react';
import { removeGuide, type SavedGuide } from '@/lib/store';
import { APP_NAME, TAGLINE } from '@/lib/brand';
import { Icon } from './Icon';
import { Logo } from './Logo';

export function AskScreen({
  onAsk,
  saved,
  onOpen,
  onChange,
}: {
  onAsk: (r: string) => void;
  saved: SavedGuide[];
  onOpen: (g: SavedGuide) => void;
  onChange: () => void;
}) {
  const [text, setText] = useState('');
  const hdr = useRef<HTMLElement>(null);
  useIntro(hdr);
  const go = () => text.trim() && onAsk(text.trim());

  return (
    <main className="wrap ask">
      <header ref={hdr} className="hdr m-enter">
        <Logo size={56} />
        <div className="hdr-text">
          <h1>{APP_NAME}</h1>
          <p className="sub">{TAGLINE}</p>
        </div>
      </header>

      {saved.length > 0 && (
        <section className="m-enter" style={{ '--i': 1 } as React.CSSProperties}>
          <h2 className="sec-h small">Your guides</h2>
          <div className="glist">
            {saved.map((g) => {
              const meta = g.blocks.find((b) => b.type === 'meta');
              return (
                <div key={g.id} className="saved-row">
                  <button className="saved-open" onClick={() => onOpen(g)}>
                    <Icon name="book-open-text" size={22} />
                    <span className="txt">
                      <b>{meta?.type === 'meta' ? meta.title : g.request}</b>
                      <small>
                        {new Date(g.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · {g.request}
                      </small>
                    </span>
                  </button>
                  <button
                    className="ibtn sm"
                    aria-label="Delete guide"
                    onClick={() => {
                      removeGuide(g.id);
                      onChange();
                    }}
                  >
                    <Icon name="trash" size={20} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
      {/* The composer sits at the bottom of the screen, where the thumb reaches it. */}
      <form
        className="panel ask-card m-enter"
        style={{ '--i': 2 } as React.CSSProperties}
        onSubmit={(e) => {
          e.preventDefault();
          go();
        }}
      >
        <label htmlFor="req" className="ask-label">
          What do you want to learn?
        </label>
        <textarea
          id="req"
          value={text}
          maxLength={300}
          rows={3}
          placeholder="In your own words, e.g. “change a flat tire, I’m on the side of the road”"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              go();
            }
          }}
        />
        <div className="ask-foot">
          <span className="cap">Up to 3 quick questions, then your guide</span>
          <button className="btn has-ic" disabled={!text.trim()}>
            Continue <Icon name="arrow-right" />
          </button>
        </div>
      </form>
    </main>
  );
}

/**
 * First visit only: the logo with name and tagline appears large in the middle of the screen, waits,
 * then glides to its place in the top-left corner while shrinking; the rest of the screen fades in after.
 * The layout script sets html[data-intro] before paint (so nothing flashes); reduced motion skips it.
 */
function useIntro(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!el || root.dataset.intro !== '1') return;
    // The header row is full width: centre and scale by its content (logo + text), not by the row.
    const kids = [...el.querySelectorAll('.logo, h1, .sub')].map((c) => {
      // Text boxes stretch to the row; measure the text itself.
      const range = document.createRange();
      range.selectNodeContents(c);
      return c.classList.contains('logo') ? c.getBoundingClientRect() : range.getBoundingClientRect();
    });
    const left = Math.min(...kids.map((k) => k.left));
    const right = Math.max(...kids.map((k) => k.right));
    const top = Math.min(...kids.map((k) => k.top));
    const bottom = Math.max(...kids.map((k) => k.bottom));
    const box = el.getBoundingClientRect();
    const scale = Math.min(1.9, (window.innerWidth - 40) / (right - left));
    const dx = window.innerWidth / 2 - (left + right) / 2;
    const dy = window.innerHeight / 2 - (top + bottom) / 2;
    const center = `translate(${dx}px, ${dy}px) scale(${scale})`;
    el.style.transformOrigin = `${(left + right) / 2 - box.left}px ${(top + bottom) / 2 - box.top}px`;
    const anim = el.animate(
      [
        { transform: center, opacity: 0, easing: 'cubic-bezier(.2,.7,.2,1)' },
        { transform: center, opacity: 1, offset: 0.2 },
        { transform: center, opacity: 1, offset: 0.55, easing: 'cubic-bezier(.65,0,.25,1)' },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 2600, fill: 'backwards' },
    );
    anim.onfinish = () => {
      el.style.transformOrigin = '';
      el.style.animation = 'none'; // keep the header's entry animation from replaying
      delete root.dataset.intro;
      try {
        localStorage.setItem('intro:v1', '1');
      } catch (err) {
        console.error('[intro] could not save the seen flag', err);
      }
    };
    return () => anim.cancel();
  }, [ref]);
}
