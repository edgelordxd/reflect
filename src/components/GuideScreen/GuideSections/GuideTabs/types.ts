import type { ReactNode } from 'react';
import type { Section } from '../types';

export type GuideTabsProps = {
  sections: Section[];
  /** The "still writing" line, shown at the end of the last tab. */
  tail: ReactNode;
  /** Panels after the guide, shown under the last tab. */
  end: ReactNode;
  /** The guide is still being written: more sections may come. */
  live: boolean;
  onTab?: (tabIndex: number) => void;
};
