'use client';
import { useEffect } from 'react';
import { liquidBg } from '@/lib/liquid-bg';

/** Starts the WebGL background once and stops it when the page goes away. */
export function useLogic() {
  useEffect(() => {
    const background = liquidBg();
    if (background) document.documentElement.classList.add('has-liquid-bg');

    return () => background?.stop();
  }, []);
}
