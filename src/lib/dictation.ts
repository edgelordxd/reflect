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
  onresult: ((event: { results: SpeechRecognitionResultList }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type RecognitionConstructor = new () => Recognition;

const subscribeToNothing = () => () => {};

const LOCALE: Record<Lang, string> = { en: 'en-US', uk: 'uk-UA' };

/** The browser's speech recognition, under its standard or its WebKit name; undefined where there is none. */
function recognitionConstructor(): RecognitionConstructor | undefined {
  const speechWindow = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
}

/** Joins what was already typed with what is being said, with one space between them. */
export function joinDictation(before: string, said: string): string {
  const spoken = said.trim();
  if (!spoken) return before;
  return before && !/\s$/.test(before) ? `${before} ${spoken}` : `${before}${spoken}`;
}

export type DictationState = 'idle' | 'listening' | 'blocked';

/**
 * `start(before)` listens and calls `onText` with `before` plus everything heard so far (interim words included,
 * so the text appears as the person speaks). Stops on `stop()`, on silence, or on an error.
 */
export function useDictation(lang: Lang, onText: (text: string) => void) {
  const supported = useSyncExternalStore(
    subscribeToNothing,
    () => Boolean(recognitionConstructor()),
    () => false,
  );
  const [state, setState] = useState<DictationState>('idle');
  const recognition = useRef<Recognition | null>(null);

  // The latest callback, so words heard after a re-render reach the current input.
  const latestOnText = useRef(onText);
  useEffect(() => {
    latestOnText.current = onText;
  });

  useEffect(() => () => recognition.current?.abort(), []);

  const stop = useCallback(() => recognition.current?.stop(), []);

  const start = useCallback(
    (before: string) => {
      const Recognition = recognitionConstructor();
      if (!Recognition || recognition.current) return;

      const listener = new Recognition();
      listener.lang = LOCALE[lang];
      listener.continuous = true;
      listener.interimResults = true;

      // Every result so far, interim ones included, joined into one text.
      listener.onresult = (event) => {
        let said = '';
        for (let index = 0; index < event.results.length; index++) said += event.results[index]?.[0]?.transcript ?? '';
        latestOnText.current(joinDictation(before, said));
      };

      listener.onerror = (event) => {
        // 'no-speech' and 'aborted' are normal endings; anything else is worth a line in the console.
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') setState('blocked');
        else if (event.error !== 'no-speech' && event.error !== 'aborted')
          console.error('[dictation] stopped:', event.error);
      };

      listener.onend = () => {
        recognition.current = null;
        setState((current) => (current === 'blocked' ? current : 'idle'));
      };

      recognition.current = listener;
      setState('listening');

      try {
        listener.start();
      } catch (error) {
        console.error('[dictation] could not start', error);
        recognition.current = null;
        setState('idle');
      }
    },
    [lang],
  );

  return { supported, state, start, stop };
}
