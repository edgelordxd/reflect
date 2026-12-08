'use client';
import { useEffect, useRef } from 'react';

/** Keeps --p on the bar at how far the page is scrolled, from 0 to 1, updated at most once a frame. */
export function useLogic() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let animationFrameId = 0;

    const onScroll = () => {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        const scrollableHeight = document.documentElement.scrollHeight - innerHeight;
        const progress = scrollableHeight > 0 ? Math.min(scrollY / scrollableHeight, 1) : 0;
        bar.current?.style.setProperty('--p', String(progress));
      });
    };

    addEventListener('scroll', onScroll, { passive: true });

    return () => removeEventListener('scroll', onScroll);
  }, []);

  return { bar };
}
