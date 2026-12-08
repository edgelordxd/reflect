import { useSyncExternalStore } from 'react';
import { BG_KEY, BG_OFFER_KEY } from './constants/prefs';

/* Calm mode (design system: CalmMode). html[data-bg='still'] freezes the liquid background on its frame and stops the
   logo waves; nothing else changes. The layout's inline script (BG_FLAG, same key) sets the attribute before paint. */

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
    localStorage.setItem(BG_OFFER_KEY, '1'); // a choice made anywhere retires the first-visit offer
  } catch (error) {
    console.error('[bg] could not save the background choice', error);
  }

  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useBgAnimated(): boolean {
  return useSyncExternalStore(subscribe, isBgAnimated, () => true);
}

/** The first-visit offer to turn the moving background off: shown until the person picks either way. */
export function offerSeen(): boolean {
  try {
    return localStorage.getItem(BG_OFFER_KEY) === '1' || localStorage.getItem(BG_KEY) !== null;
  } catch (error) {
    console.error('[bg] could not read the offer flag', error);
    return true;
  }
}

export function dismissOffer() {
  try {
    localStorage.setItem(BG_OFFER_KEY, '1');
  } catch (error) {
    console.error('[bg] could not save the offer flag', error);
  }
}
