import { Fragment, type ReactNode } from 'react';

/* A tiny Markdown renderer for what the model is allowed to write: paragraphs, "- " lists,
 **bold** and *italic*. React elements only, no HTML injection. */

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function Md({ text }: { text: string }) {
  const groups: { list: boolean; lines: string[] }[] = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) {
      groups.push({ list: false, lines: [] });
      continue;
    }
    const isItem = /^[-*•]\s+/.test(line) || /^\d+[.)]\s+/.test(line);
    const last = groups[groups.length - 1];
    const content = isItem ? line.replace(/^([-*•]|\d+[.)])\s+/, '') : line;
    if (last && last.list === isItem && (isItem || last.lines.length)) last.lines.push(content);
    else groups.push({ list: isItem, lines: [content] });
  }
  return (
    <>
      {groups
        .filter((g) => g.lines.length)
        .map((g, i) =>
          g.list ? (
            <ul key={i}>
              {g.lines.map((l, j) => (
                <li key={j}>{inline(l)}</li>
              ))}
            </ul>
          ) : (
            <p key={i}>{inline(g.lines.join(' '))}</p>
          ),
        )}
    </>
  );
}
