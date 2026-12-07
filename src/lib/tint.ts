/** Step colours: each step of one flow floods the background with its own colour, picked at random, never twice. */
export const TINTS = ['red', 'orange', 'yellow', 'green', 'aqua', 'blue', 'violet', 'magenta'] as const;
export type Tint = (typeof TINTS)[number];

/** A fresh random order of all 8 colours (Fisher–Yates); step n of a flow takes order[n], so no colour repeats. */
export function shuffleTints(random: () => number = Math.random): Tint[] {
  const a: Tint[] = [...TINTS];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const t = a[i] as Tint;
    a[i] = a[j] as Tint;
    a[j] = t;
  }
  return a;
}

/** Sets the background colour (html[data-tint], see app.css); null brings back the home screen's mixed colours. */
export function setTint(tint: Tint | null | undefined) {
  const root = document.documentElement;
  if (tint) root.dataset.tint = tint;
  else delete root.dataset.tint;
}
