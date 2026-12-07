'use client';
import { useEffect } from 'react';
import { liquidBg } from '@/lib/liquid-bg';

/** The flowing pastel background from Aspect. Without WebGL the static blobs from glass.css stay. */
export function LiquidBg() {
  useEffect(() => {
    const bg = liquidBg();
    if (bg) document.documentElement.classList.add('has-liquid-bg');
    return () => bg?.stop();
  }, []);
  return null;
}
