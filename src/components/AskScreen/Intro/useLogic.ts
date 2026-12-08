'use client';
import { useEffect, useRef } from 'react';
import { DURATION_MS, HIDDEN, SHOWN, SHOWN_FROM, SHOWN_UNTIL } from './constants';

/** Plays the soft dissolve once: in, hold, out. The header then appears with the same dissolve (.dissolve-in). */
export function useLogic(onDone: () => void) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = box.current;
    if (!element) return;

    const animation = element.animate(
      [
        { ...HIDDEN, easing: 'cubic-bezier(.2,.7,.2,1)' },
        { ...SHOWN, offset: SHOWN_FROM },
        { ...SHOWN, offset: SHOWN_UNTIL, easing: 'cubic-bezier(.4,0,.6,1)' },
        HIDDEN,
      ],
      { duration: DURATION_MS, fill: 'both' },
    );
    animation.onfinish = onDone;

    return () => animation.cancel();
  }, [onDone]);

  return { box };
}
