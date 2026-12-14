'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { setTint } from '@/lib/tint';
import { NEXT_KEYS, PREV_KEYS, SLIDES, SWIPE_MIN, SWIPE_SLOPE } from './constants';
import { slideTint } from './slideTint';

/** Slide number from the address (#3 = third slide), so a reload or a shared link opens the same slide. */
function slideFromHash() {
  const number = Number.parseInt(window.location.hash.slice(1), 10);
  if (Number.isNaN(number)) return 0;

  return Math.min(Math.max(number - 1, 0), SLIDES.length - 1);
}

/** The deck's state: current slide, keys, swipes, the address hash and full screen. */
export function useLogic() {
  const [index, setIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const goTo = useCallback((next: number) => {
    const clamped = Math.min(Math.max(next, 0), SLIDES.length - 1);
    setIndex(clamped);
    window.history.replaceState(null, '', `#${clamped + 1}`);
  }, []);

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const previous = useCallback(() => goTo(index - 1), [goTo, index]);

  // Open on the slide in the address, and follow it when it is edited by hand.
  useEffect(() => {
    const syncFromHash = () => setIndex(slideFromHash());
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);

    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  // Each slide floods the background with its colour; leaving the deck brings back the mixed one.
  useEffect(() => setTint(slideTint(index)), [index]);
  useEffect(() => () => setTint(null), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      // A focused link or button handles Enter and Space itself.
      const onControl = event.target instanceof HTMLElement && event.target.closest('a, button');
      if (onControl && (event.key === 'Enter' || event.key === ' ')) return;

      if (NEXT_KEYS.includes(event.key)) {
        event.preventDefault();
        next();
      } else if (PREV_KEYS.includes(event.key)) {
        event.preventDefault();
        previous();
      } else if (event.key === 'Home') {
        goTo(0);
      } else if (event.key === 'End') {
        goTo(SLIDES.length - 1);
      } else if (event.key === 'f' || event.key === 'F') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, next, previous]);

  const onTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    const start = touchStart.current;
    const touch = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !touch) return;

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    // A short or mostly vertical move is a tap or a scroll of a tall slide.
    if (Math.abs(deltaX) < SWIPE_MIN || Math.abs(deltaX) < Math.abs(deltaY) * SWIPE_SLOPE) return;

    if (deltaX < 0) next();
    else previous();
  };

  return { index, slide: SLIDES[index], total: SLIDES.length, next, previous, onTouchStart, onTouchEnd };
}

/** Full screen for the call (key F); browsers without it (iPhone Safari) just ignore the key. */
function toggleFullscreen() {
  if (document.fullscreenElement) {
    void document.exitFullscreen();
    return;
  }

  document.documentElement.requestFullscreen?.().catch((error: unknown) => {
    console.warn('deck: full screen refused', error instanceof Error ? error.message : 'unknown');
  });
}
