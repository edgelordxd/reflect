import { useSyncExternalStore } from 'react';

/* Calm mode (design system: CalmMode). html[data-bg='still'] freezes the liquid background on its frame and stops the
   logo waves; nothing else changes. The layout's inline script (BG_FLAG, same key) sets the attribute before paint. */

const BG_KEY = 'bg:v1';
const OFFER_KEY = 'bgOffer:v1';
const listeners = new Set<() => void>();

export function isBgAnimated(): boolean {
  return typeof document === 'undefined' || document.documentElement.dataset.bg !== 'still';
}

export function setBgAnimated(on: boolean) {
  const root = document.documentElement;
  if (on) delete root.dataset.bg;
  else root.dataset.bg = 'still';
  try {
    localStorage.setItem(BG_KEY, on ? 'live' : 'still');
    localStorage.setItem(OFFER_KEY, '1'); // a choice made anywhere retires the first-visit offer
  } catch (err) {
    console.error('[bg] could not save the background choice', err);
  }
  listeners.forEach((f) => f());
}

function subscribe(f: () => void) {
  listeners.add(f);
  return () => listeners.delete(f);
}
export function useBgAnimated(): boolean {
  return useSyncExternalStore(subscribe, isBgAnimated, () => true);
}

/** The first-visit offer to turn the moving background off: shown until the person picks either way. */
export function offerSeen(): boolean {
  try {
    return localStorage.getItem(OFFER_KEY) === '1' || localStorage.getItem(BG_KEY) !== null;
  } catch (err) {
    console.error('[bg] could not read the offer flag', err);
    return true;
  }
}
export function dismissOffer() {
  try {
    localStorage.setItem(OFFER_KEY, '1');
  } catch (err) {
    console.error('[bg] could not save the offer flag', err);
  }
}
