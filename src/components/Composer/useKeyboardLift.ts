'use client';
import { useEffect, type RefObject } from 'react';

/** The gap between the input and an on-screen keyboard, in pixels. */
const KEYBOARD_GAP = 12;

/** Less hidden page than this is a browser bar, not a keyboard. */
const KEYBOARD_MIN_HEIGHT = 80;

/**
 * Keeps the input 12px above an on-screen keyboard by setting --lift on its form (CSS moves only this row, with a GPU
 * transform). iOS already shifts the whole page so the focused input sits right on the keyboard, and that shift is
 * invisible to JS (seen on a real iPhone: innerHeight 658, visualViewport 376, offsetTop 0, scrollY 0), so we only add
 * the gap. Browsers that shrink the page instead (Android, interactive-widget=resizes-content) need no lift.
 * ?kb=debug shows the numbers above the input.
 */
export function useKeyboardLift(field: RefObject<HTMLTextAreaElement | null>) {
  useEffect(() => {
    const visualViewport = window.visualViewport;
    if (!visualViewport) return;

    const debug = new URLSearchParams(location.search).get('kb') === 'debug';
    let animationFrameId = 0;

    const measure = () => {
      const form = field.current?.form;
      if (!form) return;

      // More than 0 only when a keyboard covers the page instead of shrinking it (iOS).
      const hiddenByKeyboard = innerHeight - (visualViewport.offsetTop + visualViewport.height);
      const lift = hiddenByKeyboard > KEYBOARD_MIN_HEIGHT ? KEYBOARD_GAP : 0;
      form.style.setProperty('--lift', `${lift}px`);

      if (debug) {
        const numbers = [
          `ih ${innerHeight}`,
          `vvh ${Math.round(visualViewport.height)}`,
          `vvt ${Math.round(visualViewport.offsetTop)}`,
          `sy ${Math.round(scrollY)}`,
          `lift ${lift}`,
        ];
        form.setAttribute('data-debug', numbers.join(' '));
      }
    };

    // At most one measurement per frame, however many resize and scroll events arrive.
    const scheduleMeasure = () => {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(measure);
    };

    scheduleMeasure();
    visualViewport.addEventListener('resize', scheduleMeasure);
    visualViewport.addEventListener('scroll', scheduleMeasure);

    return () => {
      cancelAnimationFrame(animationFrameId);
      visualViewport.removeEventListener('resize', scheduleMeasure);
      visualViewport.removeEventListener('scroll', scheduleMeasure);
    };
  }, [field]);
}
