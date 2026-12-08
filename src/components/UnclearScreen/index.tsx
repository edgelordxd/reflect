'use client';
import { Composer } from '../Composer';
import { Icon } from '../Icon';
import type { UnclearScreenProps } from './types';
import { useLogic } from './useLogic';

/** The model could not understand the request (e.g. "Bb"), or it is not about learning: offer its suggestions and a
    way to write it again. Same screen, different words (design system: UnclearScreen). */
export function UnclearScreen(props: UnclearScreenProps) {
  const { request, suggestions, busy, onAsk, onBack } = props;
  const { strings, text, setText, hasSuggestions, title, caption, submit } = useLogic(props);

  return (
    <main className="wrap ask qs">
      <div className="topbar m-enter">
        <button className="navbtn" aria-label={strings.back} onClick={onBack}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <p className="topbar-req" title={request}>
          {request}
        </p>
      </div>

      <section className="ask-hero q-main" aria-live="polite">
        <div className="q-body m-swap">
          <h2 id="unclear-title" className="rb">
            {title}
          </h2>
          <p className="cap rb">{caption}</p>

          {hasSuggestions && (
            <div className="opts">
              {suggestions.map((suggestion, index) => (
                <button
                  key={suggestion}
                  className="opt m-enter"
                  style={{ '--i': index } as React.CSSProperties}
                  disabled={busy}
                  onClick={() => onAsk(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <Composer
        value={text}
        onChange={setText}
        onSubmit={submit}
        labelledBy="unclear-title"
        placeholder={strings.rewritePlaceholder}
        sendLabel={strings.continue}
        busy={busy}
      />
    </main>
  );
}
