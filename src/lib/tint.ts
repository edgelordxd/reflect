/** Step colours: each step of one flow floods the background with its own colour, picked at random, never twice. */
export const TINTS = ['red', 'orange', 'yellow', 'green', 'aqua', 'blue', 'violet', 'magenta'] as const;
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

/** The accent of screens without a step colour (home, guide); the layout starts with it too. */
export const HOME_ACCENT = 'black'; // black on the mixed background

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
