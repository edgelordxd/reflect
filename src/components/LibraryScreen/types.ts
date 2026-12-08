import type { SavedGuide } from '@/types/guide';

export type LibraryScreenProps = {
  saved: SavedGuide[];
  onOpen: (guide: SavedGuide) => void;
  /** A guide was deleted: the list must be read again. */
  onChange: () => void;
  onBack: () => void;
};
