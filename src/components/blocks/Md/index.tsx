import { Fragment, type ReactNode } from 'react';
import { groupLines, splitInline } from './parse';
import type { MdProps } from './types';

/* A tiny Markdown renderer for what the model is allowed to write: paragraphs, "- " lists,
 **bold** and *italic*. React elements only, no HTML injection. */

function renderInline(text: string): ReactNode[] {
  return splitInline(text).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={index}>{part.slice(1, -1)}</em>;
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function Md({ text }: MdProps) {
  return (
    <>
      {groupLines(text).map((group, groupIndex) =>
        group.list ? (
          <ul key={groupIndex}>
            {group.lines.map((line, lineIndex) => (
              <li key={lineIndex}>{renderInline(line)}</li>
            ))}
          </ul>
        ) : (
          <p key={groupIndex}>{renderInline(group.lines.join(' '))}</p>
        ),
      )}
    </>
  );
}
