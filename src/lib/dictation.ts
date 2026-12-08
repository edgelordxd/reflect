'use client';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Lang } from './i18n';

/* Dictation with the browser's own speech recognition (Web Speech API): free, no server, no model.
   Safari (iOS 14.5+) and Chrome have it as webkitSpeechRecognition; where it is missing (Firefox, some in-app
   browsers) `supported` stays false and the mic is simply not shown. The language follows the interface. */

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { results: SpeechRecognitionResultList }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type RecognitionCtor = new () => Recognition;
const noop = () => () => {};

const LOCALE: Record<Lang, string> = { en: 'en-US', uk: 'uk-UA' };

function ctor(): RecognitionCtor | undefined {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

/** Joins what was already typed with what is being said, with one space between them. */
export function joinDictation(before: string, said: string): string {
  const s = said.trim();
  if (!s) return before;
  return before && !/\s$/.test(before) ? `${before} ${s}` : `${before}${s}`;
}

export type DictationState = 'idle' | 'listening' | 'blocked';

/**
 * `start(before)` listens and calls `onText` with `before` plus everything heard so far (interim words included,
 * so the text appears as the person speaks). Stops on `stop()`, on silence, or on an error.
 */
export function useDictation(lang: Lang, onText: (text: string) => void) {
  const supported = useSyncExternalStore(
    noop,
    () => Boolean(ctor()),
    () => false,
  );
  const [state, setState] = useState<DictationState>('idle');
  const rec = useRef<Recognition | null>(null);
  const emit = useRef(onText);
  useEffect(() => {
    emit.current = onText;
  });
  useEffect(() => () => rec.current?.abort(), []);

  const stop = useCallback(() => rec.current?.stop(), []);

  const start = useCallback(
    (before: string) => {
      const Ctor = ctor();
      if (!Ctor || rec.current) return;
      const r = new Ctor();
      r.lang = LOCALE[lang];
      r.continuous = true;
      r.interimResults = true;
      r.onresult = (e) => {
        let said = '';
        for (let i = 0; i < e.results.length; i++) said += e.results[i]?.[0]?.transcript ?? '';
        emit.current(joinDictation(before, said));
      };
      r.onerror = (e) => {
        // 'no-speech' and 'aborted' are normal endings; anything else is worth a line in the console.
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setState('blocked');
        else if (e.error !== 'no-speech' && e.error !== 'aborted') console.error('[dictation] stopped:', e.error);
      };
      r.onend = () => {
        rec.current = null;
        setState((s) => (s === 'blocked' ? s : 'idle'));
      };
      rec.current = r;
      setState('listening');
      try {
        r.start();
      } catch (err) {
        console.error('[dictation] could not start', err);
        rec.current = null;
        setState('idle');
      }
    },
    [lang],
  );

  return { supported, state, start, stop };
}
