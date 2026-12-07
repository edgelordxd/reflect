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
};

const KEY = 'guides:v1';
const MAX = 12;

export function loadGuides(): SavedGuide[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function saveGuide(g: SavedGuide) {
  try {
    const rest = loadGuides().filter((x) => x.id !== g.id);
    localStorage.setItem(KEY, JSON.stringify([g, ...rest].slice(0, MAX)));
  } catch {
    /* storage full or blocked: the guide still shows, it just is not kept */
  }
}

export function removeGuide(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify(loadGuides().filter((x) => x.id !== id)));
    localStorage.removeItem(checksKey(id));
  } catch {}
}

/* Ticked checklist items, per guide: { "<block index>": [true, false, ...] }. Kept apart from the guide itself so a
   tick does not rewrite the whole guide list. */
const checksKey = (guideId: string) => `checks:v1:${guideId}`;

export function loadChecks(guideId: string, block: number): boolean[] {
  try {
    const all = JSON.parse(localStorage.getItem(checksKey(guideId)) ?? '{}') as Record<string, boolean[]>;
    return Array.isArray(all[block]) ? all[block] : [];
  } catch {
    return [];
  }
}

export function saveChecks(guideId: string, block: number, done: boolean[]) {
  try {
    const all = JSON.parse(localStorage.getItem(checksKey(guideId)) ?? '{}') as Record<string, boolean[]>;
    all[block] = done;
    localStorage.setItem(checksKey(guideId), JSON.stringify(all));
  } catch (err) {
    console.error('[store] save checks failed', err);
  }
}
