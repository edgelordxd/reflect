'use client';
import { useState } from 'react';
import { Composer } from './Composer';
import { Icon } from './Icon';

/** The model could not understand the request (e.g. "Bb"): offer its guesses and a way to write it again. */
export function UnclearScreen({
  request,
  suggestions,
  busy,
  onAsk,
  onBack,
}: {
  request: string;
  suggestions: string[];
  busy: boolean;
  onAsk: (request: string) => void;
  onBack: () => void;
}) {
  const [text, setText] = useState('');
  return (
    <main className="wrap ask qs">
      <div className="topbar m-enter">
        <button className="navbtn" aria-label="Back" onClick={onBack}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <p className="topbar-req" title={request}>
          {request}
        </p>
      </div>

      <section className="ask-hero q-main" aria-live="polite">
        <div className="q-body m-swap">
          <h2 id="unclear-title" className="rb">
            What did you mean?
          </h2>
          <p className="cap rb">
            We could not make sense of “{request}”.{' '}
            {suggestions.length ? 'Pick one, or write it again.' : 'Write it again in a few words.'}
          </p>
          {suggestions.length > 0 && (
            <div className="opts">
              {suggestions.map((s, k) => (
                <button
                  key={s}
                  className="opt m-enter"
                  style={{ '--i': k } as React.CSSProperties}
                  disabled={busy}
                  onClick={() => onAsk(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <Composer
        value={text}
        onChange={setText}
        onSubmit={() => onAsk(text.trim())}
        labelledBy="unclear-title"
        placeholder="Write it again in a few words"
        sendLabel="Continue"
        busy={busy}
      />
    </main>
  );
}
