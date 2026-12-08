import { HOME_ACCENT, TINTS } from './constants/tint';
export type Tint = (typeof TINTS)[number];

/** A fresh random order of all 8 colours (Fisher–Yates); step n of a flow takes order[n], so no colour repeats. */
export function shuffleTints(random: () => number = Math.random): Tint[] {
  const order: Tint[] = [...TINTS];

  // Walk from the end, swapping each colour with a random one at or before it.
  for (let index = order.length - 1; index > 0; index--) {
    const swapWith = Math.floor(random() * (index + 1));
    const current = order[index] as Tint;
    order[index] = order[swapWith] as Tint;
    order[swapWith] = current;
  }

  return order;
}

/**
 * Sets the step colour: the background (html[data-tint], see app.css) and the accent (html[data-accent], accent.css)
 * follow it, so buttons, picked answers and links match the background. null brings back the home colours.
 */
export function setTint(tint: Tint | null | undefined) {
  const root = document.documentElement;
  if (tint) root.dataset.tint = tint;
  else delete root.dataset.tint;
  root.dataset.accent = tint ?? HOME_ACCENT;
}
