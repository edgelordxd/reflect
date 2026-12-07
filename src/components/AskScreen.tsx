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
  // Keyboard: the page itself never scrolls (html.ask-lock). The screen slides up with a GPU transform, so that
  // the input always ends 12px above the top edge of the keyboard and the question stays visible above it. The lift is measured from where the input really
  // is, so it works whether the browser shrinks the page (Android) or pans it (iOS), and it eases down on close.
  useEffect(() => {
    const vv = window.visualViewport;
    const screen = shell.current;
    if (!vv || !screen) return;
    document.documentElement.classList.add('ask-lock');
    const debug = new URLSearchParams(location.search).get('kb') === 'debug';
    let raf = 0;
    const measure = () => {
      const input = field.current;
      if (!input) return;
      const visibleBottom = vv.offsetTop + vv.height;
      const now = new DOMMatrix(getComputedStyle(screen).transform).m42; // current (possibly mid-transition) shift
      const natural = input.getBoundingClientRect().bottom - now; // where the input ends without any lift
      const lift = Math.max(0, Math.round(natural + 12 - visibleBottom));
      screen.style.setProperty('--lift', `${lift}px`);
      if (debug)
        input.form?.setAttribute(
          'data-debug',
          `ih ${innerHeight} vvh ${Math.round(vv.height)} vvt ${Math.round(vv.offsetTop)} sy ${Math.round(scrollY)} in ${Math.round(natural)} lift ${lift}`,
        );
    };
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      cancelAnimationFrame(raf);
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
      document.documentElement.classList.remove('ask-lock');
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
