'use client';
import { useState } from 'react';
import { removeGuide, type SavedGuide } from '@/lib/store';
import { APP_NAME } from '@/lib/brand';
import { Icon } from './Icon';
import { Logo } from './Logo';

const EXAMPLES = [
  'Replace a tire',
  'Understand how a mortgage works',
  'Bake my first sourdough',
  'Start running at 35',
];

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
  const go = (r = text) => r.trim() && onAsk(r.trim());

  return (
    <main className="wrap ask">
      <header className="hdr m-enter">
        <Logo size={56} />
        <div className="hdr-text">
          <h1>{APP_NAME}</h1>
          <p className="sub">Guides written for your situation</p>
        </div>
      </header>

      <form
        className="panel ask-card m-enter"
        style={{ '--i': 1 } as React.CSSProperties}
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

      <section className="m-enter" style={{ '--i': 2 } as React.CSSProperties}>
        <p className="cap ex-cap">Or try one</p>
        <div className="chips">
          {EXAMPLES.map((ex) => (
            <button key={ex} className="chip" onClick={() => go(ex)}>
              {ex}
            </button>
          ))}
        </div>
      </section>

      {saved.length > 0 && (
        <section className="m-enter" style={{ '--i': 3 } as React.CSSProperties}>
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
    </main>
  );
}
