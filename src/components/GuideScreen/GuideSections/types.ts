import type { ReactNode } from 'react';
import type { Block } from '@/lib/schema';

/** A block with its position in the whole guide (the position is its React key and its animation state key). */
export type NumberedBlock = { block: Block; index: number };

/** title: the full section name, shown above its text; tab: one or two words for the tab row. */
export type Section = { title: string; tab: string; blocks: NumberedBlock[] };

/** How each block entered the screen: unrolling while the guide is written, or already shown. */
export type ArrivalState = 'reveal' | 'shown';

export type GuideSectionsProps = {
  body: Block[];
  /** Show the calm "still writing" line below the newest block (the header shows its own until the title arrives). */
  waiting: boolean;
  /** Called with the open tab's number (the guide's title shows on the first tab only). */
  onTab?: (tabIndex: number) => void;
  /** Still streaming: the last section is growing. */
  writing: boolean;
  /** Panels after the guide (follow-up offer, fit check). */
  end: ReactNode;
};
