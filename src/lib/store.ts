import type { Answer, Block } from './schema';

/* Finished guides live in localStorage: no accounts, no database, and they open offline. */
export type SavedGuide = {
  id: string;
  request: string;
  answers: Answer[];
  blocks: Block[];
  at: number;
  /** The detailed version, written after the follow-up questions. */
  detailed?: boolean;
  /** The short, plain version ("Simpler" at the end of a guide). */
  simpler?: boolean;
  /** Health, law, big money: written with the "does not replace a specialist" note (src/lib/route.ts). */
  expert?: boolean;
};

const KEY = 'guides:v1';
const MAX = 12;

export function loadGuides(): SavedGuide[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch (err) {
    console.error('[store] load failed', err);
    return [];
  }
}

export function saveGuide(g: SavedGuide) {
  try {
    const rest = loadGuides().filter((x) => x.id !== g.id);
    localStorage.setItem(KEY, JSON.stringify([g, ...rest].slice(0, MAX)));
  } catch (err) {
    // Storage full or blocked: the guide still shows, it just is not kept.
    console.error('[store] save failed', err);
  }
}

export function removeGuide(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify(loadGuides().filter((x) => x.id !== id)));
    localStorage.removeItem(`checks:v1:${id}`); // ticks from the old checklist block
  } catch (err) {
    console.error('[store] remove failed', err);
  }
}
