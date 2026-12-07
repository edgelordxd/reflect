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
  // html[data-intro] is set before paint by the layout script on the first visit.
  const [intro, setIntro] = useState(false);
  useEffect(() => {
    if (document.documentElement.dataset.intro === '1') setIntro(true); // eslint-disable-line react-hooks/set-state-in-effect -- reads a flag only the browser has
  }, []);
  const introDone = useCallback(() => {
    hdr.current?.style.setProperty('animation', 'none'); // the header is already in place; do not replay its entry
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
    <main className="wrap ask">
      <header ref={hdr} className="hdr m-enter">
        <Logo size={56} />
        <h1>{APP_NAME}</h1>
      </header>
      {intro && <Intro target={hdr} onDone={introDone} />}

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
