import type { ReactNode } from 'react';
import type { IconName } from '../../Icon';

export type OfferPanelProps = {
  /** Extra class for this offer's own spacing. */
  className: string;
  /** The text changes while it is on screen (the follow-up count arrives later). */
  live?: boolean;
  icon: IconName;
  title: string;
  text: string;
  /** The offer's buttons. */
  children: ReactNode;
};
