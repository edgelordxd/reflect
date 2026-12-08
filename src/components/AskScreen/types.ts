import type { SavedGuide } from '@/types/guide';

export type AskScreenProps = {
  onAsk: (request: string) => void;
  /** Questions are being prepared: the send button breathes and the input waits. */
  busy?: boolean;
  saved: SavedGuide[];
  /** Opens the archive of saved guides; its menu row shows only after the first guide is saved. */
  onLibrary: () => void;
  onProfile: () => void;
};
