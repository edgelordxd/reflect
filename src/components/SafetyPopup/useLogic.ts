'use client';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { useStrings } from '@/lib/i18n';

const subscribeToNothing = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

/** Focus on the card, the page blurred behind it, and Escape to close. */
export function useLogic(onClose: () => void) {
  const strings = useStrings();
  const card = useRef<HTMLDivElement>(null);

  // False during server rendering (no document to portal into), true in the browser.
  const mounted = useSyncExternalStore(subscribeToNothing, inBrowser, onServer);

  useEffect(() => {
    if (!mounted) return;

    card.current?.focus({ preventScroll: true });

    // Blurs the page itself as well (CSS html[data-safety]): backdrop-filter alone left some layers sharp.
    document.documentElement.dataset.safety = '';

    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      delete document.documentElement.dataset.safety;
    };
  }, [mounted, onClose]);

  return { strings, card, mounted };
}
