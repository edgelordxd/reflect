'use client';
import { useEffect, useRef, useState } from 'react';
import { useLang, useStrings } from '@/lib/i18n';
import { useBgAnimated } from '@/lib/prefs';
import { loadProfile } from '@/lib/profile';
import type { MenuProps } from './types';

/** Opening and closing the menu, and what its rows show. */
export function useLogic({ onLibrary, onProfile }: MenuProps) {
  const strings = useStrings();
  const lang = useLang();
  const animated = useBgAnimated();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // How many "About you" answers are saved, read each time the menu opens.
  const [answeredCount, setAnsweredCount] = useState(0);
  useEffect(() => {
    if (open) setAnsweredCount(Object.keys(loadProfile()).length); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  }, [open]);

  // Closes on a tap outside and on Escape.
  useEffect(() => {
    if (!open) return;

    const closeOnTapOutside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);

    document.addEventListener('pointerdown', closeOnTapOutside);
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.removeEventListener('pointerdown', closeOnTapOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return {
    strings,
    lang,
    animated,
    open,
    box,
    answeredCount,
    toggle: () => setOpen(!open),

    openLibrary: () => {
      setOpen(false);
      onLibrary();
    },

    openProfile: () => {
      setOpen(false);
      onProfile();
    },
  };
}
