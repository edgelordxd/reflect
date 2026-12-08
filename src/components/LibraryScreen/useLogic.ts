'use client';
import { useLang, useStrings } from '@/lib/i18n';
import { removeGuide } from '@/lib/store';
import type { SavedGuide } from '@/types/guide';
import type { LibraryScreenProps } from './types';

/** What each row shows (title, date) and deleting a guide. */
export function useLogic({ onChange }: LibraryScreenProps) {
  const strings = useStrings();
  const lang = useLang();

  /** The guide's own title once it arrived, else the request it was written for. */
  const titleOf = (guide: SavedGuide) => {
    const meta = guide.blocks.find((block) => block.type === 'meta');
    return meta?.type === 'meta' ? meta.title : guide.request;
  };

  /** "8 Dec" / "8 груд." in the interface language. */
  const dateOf = (guide: SavedGuide) =>
    new Date(guide.at).toLocaleDateString(lang === 'uk' ? 'uk' : 'en', { day: 'numeric', month: 'short' });

  /** The request; a stage guide also says which stage of its roadmap it is. */
  const subtitleOf = (guide: SavedGuide) =>
    guide.step ? `${guide.request} · ${strings.stageOf(guide.step.n, guide.step.stages.length)}` : guide.request;

  const deleteGuide = (guide: SavedGuide) => {
    removeGuide(guide.id);
    onChange();
  };

  return { strings, titleOf, dateOf, subtitleOf, deleteGuide };
}
