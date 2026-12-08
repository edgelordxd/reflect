import type { SavedGuide } from '@/types/guide';

/* Finished guides live in localStorage: no accounts, no database, and they open offline. */

const KEY = 'guides:v1';

/** Older guides drop off the end of the list. */
const MAX_GUIDES = 12;

export function loadGuides(): SavedGuide[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch (error) {
    console.error('[store] load failed', error);
    return [];
  }
}

/** Puts the guide first, replacing an older copy of it. */
export function saveGuide(guide: SavedGuide) {
  try {
    const others = loadGuides().filter((saved) => saved.id !== guide.id);
    localStorage.setItem(KEY, JSON.stringify([guide, ...others].slice(0, MAX_GUIDES)));
  } catch (error) {
    // Storage full or blocked: the guide still shows, it just is not kept.
    console.error('[store] save failed', error);
  }
}

export function removeGuide(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify(loadGuides().filter((saved) => saved.id !== id)));
    localStorage.removeItem(`checks:v1:${id}`); // ticks from the old checklist block
  } catch (error) {
    console.error('[store] remove failed', error);
  }
}
