'use client';
import { useState } from 'react';
import { useStrings } from '@/lib/i18n';
import type { UnclearScreenProps } from './types';

/** The words for an unclear or refused request, and the request typed again. */
export function useLogic({ request, suggestions, refused = false, onAsk }: UnclearScreenProps) {
  const strings = useStrings();
  const [text, setText] = useState('');
  const hasSuggestions = suggestions.length > 0;

  return {
    strings,
    text,
    setText,
    hasSuggestions,
    title: refused ? strings.refuseTitle : strings.unclearTitle,
    caption: refused ? strings.refuseText(hasSuggestions) : strings.unclearText(request, hasSuggestions),
    submit: () => onAsk(text.trim()),
  };
}
