'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { removeGuide, type SavedGuide } from '@/lib/store';
import { APP_NAME } from '@/lib/brand';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { Intro } from './Intro';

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
  const field = useRef<HTMLTextAreaElement>(null);
  // The input starts as one line and grows with the text, up to the CSS max-height.
  const grow = (el: HTMLTextAreaElement) => {
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  };
  // html[data-intro] is set before paint by the layout script on the first visit.
  const [intro, setIntro] = useState(false);
  useEffect(() => {
    if (document.documentElement.dataset.intro === '1') setIntro(true); // eslint-disable-line react-hooks/set-state-in-effect -- reads a flag only the browser has
  }, []);
  const shell = useRef<HTMLElement>(null);
  // Keyboard: the screen follows the visible part of the page (visualViewport), so the input sits 12px above the
  // keyboard, the page itself never scrolls (no background jump) and, when the keyboard closes, the screen eases down.
  useEffect(() => {
    const vv = window.visualViewport;
    const el = shell.current;
    if (!vv || !el) return;
    const body = document.body;
    document.documentElement.classList.add('ask-lock');
    let prev = vv.height;
    const update = () => {
      el.classList.toggle('kb-ease', vv.height > prev + 1); // ease only when growing; opening must keep up with the keyboard
      prev = vv.height;
      body.style.setProperty('--vvh', `${vv.height}px`);
      body.style.setProperty('--vvt', `${vv.offsetTop}px`);
      body.classList.toggle('kb-open', window.innerHeight - vv.height > 120);
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
      document.documentElement.classList.remove('ask-lock');
      body.style.removeProperty('--vvh');
      body.style.removeProperty('--vvt');
      body.classList.remove('kb-open');
    };
  }, []);
  const introDone = useCallback(() => {
    hdr.current?.classList.add('dissolve-in'); // the header appears with the same dissolve the intro ended with
    delete document.documentElement.dataset.intro;
    setIntro(false);
    try {
      localStorage.setItem('intro:v1', '1');
    } catch (err) {
      console.error('[intro] could not save the seen flag', err);
    }
  }, []);
  const go = () => text.trim() && onAsk(text.trim());

  return (
    <main ref={shell} className="wrap ask">
      <header ref={hdr} className="hdr m-enter">
        <Logo size={36} />
        <h1>{APP_NAME}</h1>
      </header>
      {intro && <Intro onDone={introDone} />}

      <section className="ask-hero m-enter" style={{ '--i': 1 } as React.CSSProperties}>
        <h2 id="ask-title">What do you want to learn?</h2>
        <p className="cap">In your own words. Up to 3 quick questions, then a guide written for you.</p>
      </section>

      {saved.length > 0 && (
        <section className="m-enter" style={{ '--i': 2 } as React.CSSProperties}>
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
      {/* Only the input and the button sit at the bottom, where the thumb reaches them. */}
      <form
        className="ask-bar m-enter"
        style={{ '--i': 3 } as React.CSSProperties}
        onSubmit={(e) => {
          e.preventDefault();
          go();
        }}
      >
        <textarea
          ref={field}
          className="glass-strong"
          aria-labelledby="ask-title"
          value={text}
          maxLength={300}
          rows={1}
          placeholder="e.g. change a flat tire"
          onChange={(e) => {
            setText(e.target.value);
            grow(e.target);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              go();
            }
          }}
        />
        <button className="ask-send" aria-label="Continue" disabled={!text.trim()}>
          <Icon name="arrow-right-bold" size={24} />
        </button>
      </form>
    </main>
  );
}
