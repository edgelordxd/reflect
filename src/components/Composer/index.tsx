'use client';
import { MAX_REQUEST } from '@/lib/constants';
import { Icon } from '../Icon';
import type { ComposerProps } from './types';
import { useLogic } from './useLogic';

/**
 * The bottom bar shared by the home screen and the questions: only a Liquid Glass input and a round send button,
 * pinned in thumb reach. The input starts as one line and grows with the text.
 *
 * Keyboard: only this row moves, so the input ends 12px above the keyboard and eases back down (useKeyboardLift.ts).
 *
 * Dictation: a microphone sits inside the input at its right end (only where the browser can recognise speech); the
 * words appear in the input as they are said. The send button stays the send button (user: a button that changes
 * with the input is counter-intuitive).
 */
export function Composer(props: ComposerProps) {
  const { value, placeholder, label, labelledBy, sendLabel, maxLength = MAX_REQUEST, busy = false, above } = props;
  const { strings, field, microphone, listening, placeholderWhileListening, canSend, ...handlers } = useLogic(props);

  return (
    <form className="ask-bar m-enter" style={{ '--i': 3 } as React.CSSProperties} onSubmit={handlers.onFormSubmit}>
      {above && <div className="ask-above">{above}</div>}

      <div className="ask-lift">
        <div className={`ask-field glass-strong${microphone.supported ? ' has-mic' : ''}`}>
          <textarea
            ref={field}
            aria-label={label}
            aria-labelledby={labelledBy}
            value={value}
            maxLength={maxLength}
            rows={1}
            placeholder={placeholderWhileListening ?? placeholder}
            readOnly={busy}
            onChange={handlers.onTextChange}
            onKeyDown={handlers.onTextKeyDown}
          />

          {microphone.supported && (
            <button
              type="button"
              className={`ask-mic${listening ? ' on' : ''}`}
              aria-label={listening ? strings.stopDictation : strings.dictate}
              aria-pressed={listening}
              disabled={busy}
              onClick={handlers.toggleMicrophone}
            >
              <Icon name={listening ? 'stop-fill' : 'microphone-bold'} size={22} />
            </button>
          )}
        </div>

        <button
          className={`ask-send${busy ? ' busy' : ''}`}
          aria-label={busy ? strings.preparing : sendLabel}
          aria-busy={busy}
          disabled={!canSend}
        >
          {/* Breathes rather than spins: a calmer wait (design system: WaitingQuestions). */}
          {busy ? <span className="breath" aria-hidden="true" /> : <Icon name="arrow-right-bold" size={24} />}
        </button>

        {busy && (
          <span className="sr-only" role="status">
            {strings.preparingStatus}
          </span>
        )}
      </div>
    </form>
  );
}
