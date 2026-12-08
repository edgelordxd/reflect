import type { SavedGuide } from '@/types/guide';
import { CHECKS_KEY_PREFIX, GUIDES_KEY, MAX_GUIDES } from './constants/store';

/* Finished guides live in localStorage: no accounts, no database, and they open offline. */

export function loadGuides(): SavedGuide[] {
  try {
    return JSON.parse(localStorage.getItem(GUIDES_KEY) ?? '[]');
  } catch (error) {
    console.error('[store] load failed', error);
    return [];
  }
}

/** Puts the guide first, replacing an older copy of it. */
export function saveGuide(guide: SavedGuide) {
  try {
    const others = loadGuides().filter((saved) => saved.id !== guide.id);
    localStorage.setItem(GUIDES_KEY, JSON.stringify([guide, ...others].slice(0, MAX_GUIDES)));
  } catch (error) {
    // Storage full or blocked: the guide still shows, it just is not kept.
    console.error('[store] save failed', error);
  }
}

export function removeGuide(id: string) {
  try {
    localStorage.setItem(GUIDES_KEY, JSON.stringify(loadGuides().filter((saved) => saved.id !== id)));
    localStorage.removeItem(CHECKS_KEY_PREFIX + id); // ticks from the old checklist block
  } catch (error) {
    console.error('[store] remove failed', error);
  }
}
