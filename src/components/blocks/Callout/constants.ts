import type { BlockOf } from '@/lib/schema';
import type { IconName } from '../../Icon';

/** The icon beside each kind of callout (a safety callout is a popup, so it has none here). */
export const TONE_ICON: Record<Exclude<BlockOf<'callout'>['tone'], 'safety'>, IconName> = {
  tip: 'lightbulb',
  note: 'info',
};
