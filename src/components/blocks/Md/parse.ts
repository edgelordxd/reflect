/* Parsing the little Markdown the model may write. Plain functions: no React. */
import type { LineGroup } from './types';

const LIST_ITEM = /^[-*•]\s+/;
const NUMBERED_ITEM = /^\d+[.)]\s+/;
const ITEM_MARKER = /^([-*•]|\d+[.)])\s+/;

/** Groups lines into paragraphs and lists. An empty line ends a paragraph; list items stay together. */
export function groupLines(text: string): LineGroup[] {
  const groups: LineGroup[] = [];

  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (!line) {
      groups.push({ list: false, lines: [] });
      continue;
    }

    const isItem = LIST_ITEM.test(line) || NUMBERED_ITEM.test(line);
    const content = isItem ? line.replace(ITEM_MARKER, '') : line;
    const lastGroup = groups[groups.length - 1];

    if (lastGroup && lastGroup.list === isItem && (isItem || lastGroup.lines.length)) lastGroup.lines.push(content);
    else groups.push({ list: isItem, lines: [content] });
  }

  return groups.filter((group) => group.lines.length);
}

/** Splits a line into plain text, **bold** and *italic* parts (the markers stay on the parts). */
export const splitInline = (text: string) => text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
