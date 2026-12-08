'use client';
import { useState } from 'react';
import { Composer } from './Composer';
import { Icon } from './Icon';
import { useT } from '@/lib/i18n';

/** The model could not understand the request (e.g. "Bb"), or it is not about learning: offer its suggestions and a
    way to write it again. Same screen, different words (design system: UnclearScreen). */
export function UnclearScreen({
  request,
  suggestions,
  refused = false,
  busy,
  onAsk,
  onBack,
}: {
  request: string;
  suggestions: string[];
  /** Not about learning or harmful (src/lib/route.ts): a polite "can't help" with things to learn instead. */
  refused?: boolean;
  busy: boolean;
  onAsk: (request: string) => void;
  onBack: () => void;
}) {
  const s = useT();
  const [text, setText] = useState('');
  return (
    <main className="wrap ask qs">
      <div className="topbar m-enter">
        <button className="navbtn" aria-label={s.back} onClick={onBack}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <p className="topbar-req" title={request}>
          {request}
        </p>
      </div>

      <section className="ask-hero q-main" aria-live="polite">
        <div className="q-body m-swap">
          <h2 id="unclear-title" className="rb">
            {refused ? s.refuseTitle : s.unclearTitle}
          </h2>
          <p className="cap rb">
            {refused ? s.refuseText(suggestions.length > 0) : s.unclearText(request, suggestions.length > 0)}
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
        placeholder={s.rewritePlaceholder}
        sendLabel={s.continue}
        busy={busy}
      />
    </main>
  );
}
