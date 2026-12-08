'use client';
import { useEffect, useRef, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react';
import { useLang, useStrings } from '@/lib/i18n';
import { useDictation } from '@/lib/dictation';
import { MAX_REQUEST } from '@/lib/constants';
import type { ComposerProps } from './types';
import { useKeyboardLift } from './useKeyboardLift';

/** Makes the input as tall as its text (one line when empty). The extra 2px avoids a scrollbar from rounding. */
function growToFit(textarea: HTMLTextAreaElement) {
  textarea.style.height = 'auto';
  textarea.style.height = `${textarea.scrollHeight + 2}px`;
}

/** The input's behaviour: growing with the text, the keyboard lift, dictation and sending. */
export function useLogic({ value, onChange, onSubmit, maxLength = MAX_REQUEST, busy = false }: ComposerProps) {
  const strings = useStrings();
  const field = useRef<HTMLTextAreaElement>(null);

  // Back to one line after the text is cleared.
  useEffect(() => {
    if (field.current && !value) field.current.style.height = '';
  }, [value]);

  useKeyboardLift(field);

  // Dictation: the words appear in the input as they are said.
  const microphone = useDictation(useLang(), (text) => {
    onChange(text.slice(0, maxLength));
    if (field.current) requestAnimationFrame(() => field.current && growToFit(field.current));
  });
  const listening = microphone.state === 'listening';

  // Sending stops listening, so late words cannot change the sent text.
  const stopMicrophone = microphone.stop;
  useEffect(() => {
    if (busy) stopMicrophone();
  }, [busy, stopMicrophone]);

  const send = () => {
    microphone.stop();
    if (!busy && value.trim()) onSubmit();
  };

  const placeholderWhileListening = listening
    ? strings.listening
    : microphone.state === 'blocked'
      ? strings.micBlocked
      : undefined;

  return {
    strings,
    field,
    microphone,
    listening,
    placeholderWhileListening,
    canSend: !busy && !!value.trim(),

    onFormSubmit: (event: FormEvent) => {
      event.preventDefault();
      send();
    },

    onTextChange: (event: ChangeEvent<HTMLTextAreaElement>) => {
      onChange(event.target.value);
      growToFit(event.target);
    },

    // Enter sends, Shift+Enter starts a new line.
    onTextKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        send();
      }
    },

    toggleMicrophone: () => (listening ? microphone.stop() : microphone.start(value)),
  };
}
