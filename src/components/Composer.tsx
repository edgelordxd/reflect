'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';
import { useLang, useT } from '@/lib/i18n';
import { useDictation } from '@/lib/dictation';

/**
 * The bottom bar shared by the home screen and the questions: only a Liquid Glass input and a round send button,
 * pinned in thumb reach. The input starts as one line and grows with the text.
 *
 * Keyboard: only this row moves, with a GPU transform, so the input ends 12px above the keyboard and eases back down.
 * iOS already shifts the whole page so the focused input sits right on the keyboard, and that shift is invisible to JS
 * (seen on a real iPhone: innerHeight 658, visualViewport 376, offsetTop 0, scrollY 0), so we only add the 12px gap.
 * Browsers that shrink the page instead (Android, interactive-widget=resizes-content) need no lift. ?kb=debug shows
 * the numbers above the input.
 *
 * Dictation: a microphone sits inside the input at its right end (only where the browser can recognise speech); the
 * words appear in the input as they are said. The send button stays the send button (user: a button that changes
 * with the input is counter-intuitive).
 */
export function Composer({
  value,
  onChange,
  onSubmit,
  placeholder,
  label,
  labelledBy,
  sendLabel,
  maxLength = 300,
  busy = false,
  above,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  placeholder: string;
  /** Accessible name when no visible heading names the input. */
  label?: string;
  /** id of the visible heading that names the input. */
  labelledBy?: string;
  sendLabel: string;
  maxLength?: number;
  /** Waiting for the answer: a spinner replaces the arrow, the input is read-only. */
  busy?: boolean;
  /** Floats just above the input, out of the page flow, so showing or hiding it never moves the screen. */
  above?: ReactNode;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  const grow = (el: HTMLTextAreaElement) => {
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  };
  useEffect(() => {
    if (field.current && !value) field.current.style.height = ''; // back to one line after the text is cleared
  }, [value]);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const debug = new URLSearchParams(location.search).get('kb') === 'debug';
    let raf = 0;
    const measure = () => {
      const form = field.current?.form;
      if (!form) return;
      const hidden = innerHeight - (vv.offsetTop + vv.height); // > 0 only for an overlay keyboard (iOS)
      const lift = hidden > 80 ? 12 : 0;
      form.style.setProperty('--lift', `${lift}px`);
      if (debug)
        form.setAttribute(
          'data-debug',
          `ih ${innerHeight} vvh ${Math.round(vv.height)} vvt ${Math.round(vv.offsetTop)} sy ${Math.round(scrollY)} lift ${lift}`,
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
    };
  }, []);

  const s = useT();
  const mic = useDictation(useLang(), (text) => {
    onChange(text.slice(0, maxLength));
    if (field.current) requestAnimationFrame(() => field.current && grow(field.current));
  });
  const listening = mic.state === 'listening';
  const stopMic = mic.stop;
  useEffect(() => {
    if (busy) stopMic();
  }, [busy, stopMic]);
  const send = () => {
    mic.stop();
    if (!busy && value.trim()) onSubmit();
  };
  return (
    <form
      className="ask-bar m-enter"
      style={{ '--i': 3 } as React.CSSProperties}
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      {above && <div className="ask-above">{above}</div>}
      <div className="ask-lift">
        <div className={`ask-field glass-strong${mic.supported ? ' has-mic' : ''}`}>
          <textarea
            ref={field}
            aria-label={label}
            aria-labelledby={labelledBy}
            value={value}
            maxLength={maxLength}
            rows={1}
            placeholder={listening ? s.listening : mic.state === 'blocked' ? s.micBlocked : placeholder}
            readOnly={busy}
            onChange={(e) => {
              onChange(e.target.value);
              grow(e.target);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          {mic.supported && (
            <button
              type="button"
              className={`ask-mic${listening ? ' on' : ''}`}
              aria-label={listening ? s.stopDictation : s.dictate}
              aria-pressed={listening}
              disabled={busy}
              onClick={() => (listening ? mic.stop() : mic.start(value))}
            >
              <Icon name={listening ? 'stop-fill' : 'microphone-bold'} size={22} />
            </button>
          )}
        </div>
        <button
          className={`ask-send${busy ? ' busy' : ''}`}
          aria-label={busy ? s.preparing : sendLabel}
          aria-busy={busy}
          disabled={busy || !value.trim()}
        >
          {/* Breathes rather than spins: a calmer wait (design system: WaitingQuestions). */}
          {busy ? <span className="breath" aria-hidden="true" /> : <Icon name="arrow-right-bold" size={24} />}
        </button>
        {busy && (
          <span className="sr-only" role="status">
            {s.preparingStatus}
          </span>
        )}
      </div>
    </form>
  );
}
