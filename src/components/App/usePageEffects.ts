'use client';
import { useEffect } from 'react';
import { setTint } from '@/lib/tint';
import { watchTextHalos } from '@/lib/text-halos';

/** Page-wide effects of a screen change: scroll to the top, reset the step colour, keep text halos sized. */
export function usePageEffects(screen: string) {
  // Review switch for the text blur strength: ?blur=a|b|c|off (default b, see .rb in app.css).
  useEffect(() => {
    const blur = new URLSearchParams(location.search).get('blur');
    if (blur) document.documentElement.dataset.blur = blur;
  }, []);

  useEffect(() => watchTextHalos(), []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen]);

  // Home and the guide keep the mixed home colours. Questions and About you set their own step colours, and a
  // parent's effects run after the child's, so they are skipped here.
  useEffect(() => {
    if (screen !== 'questions' && screen !== 'profile') setTint(null);
  }, [screen]);
}
