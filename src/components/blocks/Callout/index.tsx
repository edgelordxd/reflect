'use client';
import type { BlockOf } from '@/lib/schema';
import { Icon, type IconName } from '../../Icon';
import { Md } from '../Md';
import { SafetyCallout } from './SafetyCallout';
import type { CalloutProps } from './types';

const TONE_ICON: Record<Exclude<BlockOf<'callout'>['tone'], 'safety'>, IconName> = { tip: 'lightbulb', note: 'info' };

/** A tip or a note beside the text; a safety warning becomes a popup instead. */
export function Callout({ block }: CalloutProps) {
  if (block.tone === 'safety') return <SafetyCallout block={block} />;

  return (
    <aside className={`callout ${block.tone}`}>
      <Icon name={TONE_ICON[block.tone]} size={22} />
      <div className="prose">
        <b className="callout-title">{block.title}</b>
        <Md text={block.md} />
      </div>
    </aside>
  );
}
