/* Splitting a guide into tabs. Plain functions: no React. */
import { getStrings } from '@/lib/i18n';
import type { Block } from '@/lib/schema';
import { TAB_LABEL_WORDS } from './constants';
import type { Section } from './types';

/** Older guides and odd model output have no short tab label: take the first two words. */
const shortLabel = (title: string) => title.split(/\s+/).slice(0, TAB_LABEL_WORDS).join(' ');

/** Safety warnings open as a popup over the guide: they belong to no tab. */
export const isSafety = (block: Block) => block.type === 'callout' && block.tone === 'safety';

/**
 * Splits the guide at its headings. Blocks before the first heading join the first section. Safety callouts are
 * left out: they would otherwise make an "Overview" tab that is empty once the popup is closed.
 */
export function splitSections(body: Block[]): Section[] {
  const sections: Section[] = [];

  body.forEach((block, index) => {
    if (isSafety(block)) return;

    if (block.type === 'heading') {
      sections.push({ title: block.text, tab: block.tab?.trim() || shortLabel(block.text), blocks: [] });
    } else if (sections.length) {
      sections[sections.length - 1]!.blocks.push({ block, index });
    } else {
      sections.push({ title: getStrings().overview, tab: getStrings().overview, blocks: [{ block, index }] });
    }
  });

  return sections;
}
