'use client';
import { useEffect, useRef } from 'react';
import { rightHalf } from '@/lib/logo-shape';

/** The right half in its resting shape: shown on the first paint and whenever motion is off. */
export const STILL_RIGHT_HALF = rightHalf();

/** One full breath of the wave peaks, in seconds. */
const BREATH_SECONDS = 4;

/** A long pause between frames (a background tab) is counted as this much, so the waves never jump. */
const MAX_FRAME_MS = 64;

/** Motion is off: reduced motion in the system or the app, or calm mode (html[data-bg='still'], menu switch). */
function isStill() {
  const root = document.documentElement;
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    root.dataset.motion === 'reduce' ||
    root.dataset.bg === 'still'
  );
}

/**
 * Animates the right half of the logo. All four waves move together: one breath of the peaks and a gentle sideways
 * flow, always at the same pace. Returns the ref for the right half's <path>.
 */
export function useLogic() {
  const rightHalfPath = useRef<SVGPathElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    let animationFrameId = 0;
    let lastFrameTime = performance.now();
    let phase = 0;

    const drawFrame = (now: number) => {
      const secondsPassed = Math.min(now - lastFrameTime, MAX_FRAME_MS) / 1000;
      lastFrameTime = now;
      phase += (secondsPassed * (Math.PI * 2)) / BREATH_SECONDS;

      const peakScale = 1 + Math.sin(phase) * 0.4; // the same peak height change for every line
      const sidewaysShift = Math.sin(phase * 0.5) * 8; // the same slow sideways drift

      rightHalfPath.current?.setAttribute('d', rightHalf(sidewaysShift, peakScale));
      animationFrameId = requestAnimationFrame(drawFrame);
    };

    // Called on start, on tab visibility changes and when calm mode is switched.
    const restart = () => {
      cancelAnimationFrame(animationFrameId);

      if (isStill()) {
        rightHalfPath.current?.setAttribute('d', STILL_RIGHT_HALF);
        return;
      }

      if (!document.hidden) {
        lastFrameTime = performance.now();
        animationFrameId = requestAnimationFrame(drawFrame);
      }
    };

    restart();
    document.addEventListener('visibilitychange', restart);
    const settingsObserver = new MutationObserver(restart);
    settingsObserver.observe(root, { attributes: true, attributeFilter: ['data-bg', 'data-motion'] });

    return () => {
      cancelAnimationFrame(animationFrameId);
      document.removeEventListener('visibilitychange', restart);
      settingsObserver.disconnect();
    };
  }, []);

  return { rightHalfPath };
}
