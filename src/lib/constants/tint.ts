/** Step colours: each step of one flow floods the background with its own colour, picked at random, never twice. */
export const TINTS = ['red', 'orange', 'yellow', 'green', 'aqua', 'blue', 'violet', 'magenta'] as const;

/** The accent of screens without a step colour (home, guide); the layout starts with it too: black on the mixed background. */
export const HOME_ACCENT = 'black';
