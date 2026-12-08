'use client';
import { useEffect, useRef } from 'react';

const HIDDEN = { opacity: 0, filter: 'blur(10px)', transform: 'scale(.97)' };
const SHOWN = { opacity: 1, filter: 'blur(0)', transform: 'none' };
const DURATION_MS = 2400;

/** Plays the soft dissolve once: in, hold, out. The header then appears with the same dissolve (.dissolve-in). */
export function useLogic(onDone: () => void) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = box.current;
    if (!element) return;

    const animation = element.animate(
      [
        { ...HIDDEN, easing: 'cubic-bezier(.2,.7,.2,1)' },
        { ...SHOWN, offset: 0.27 },
        { ...SHOWN, offset: 0.67, easing: 'cubic-bezier(.4,0,.6,1)' },
        HIDDEN,
      ],
      { duration: DURATION_MS, fill: 'both' },
    );
    animation.onfinish = onDone;

    return () => animation.cancel();
  }, [onDone]);

  return { box };
}
