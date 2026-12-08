/** One Mermaid node: its id and an optional label in any bracket shape. Group 7 is a {decision}. */
const NODE = /^([A-Za-z0-9_]+)\s*(?:\(\[(.*?)\]\)|\[\[(.*?)\]\]|\[(.*?)\]|\(\((.*?)\)\)|\((.*?)\)|(\{.*?\}))?$/;

/** Any arrow, with its optional |edge label|: A[x] -->|yes| B[y] --> C */
const ARROW = /\s*(?:-->|---|-\.->|==>|--\s[^-]*-->)\s*(?:\|[^|]*\|)?\s*/;

/** Lines that style the chart instead of adding steps. */
const STYLE_LINE = /^(classDef|class|style|linkStyle|subgraph|end|%%|click)\b/;

/**
 * Reads a Mermaid flowchart and, when it is one straight chain (no branches, no decisions), returns its labels in
 * order. Such a chain reads better as the app's own numbered steps than as a column of boxes.
 */
export function linearChain(source: string): string[] | null {
  const lines = source
    .split(/\n|;/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (!lines.length || !/^(flowchart|graph)\b/i.test(lines[0]!)) return null;

  const labels = new Map<string, string>();
  const nextOf = new Map<string, string>();
  const incomingCount = new Map<string, number>();

  for (const line of lines.slice(1)) {
    if (STYLE_LINE.test(line)) {
      if (/^(subgraph)\b/.test(line)) return null;
      continue;
    }

    // The nodes on this line, in order.
    const ids: string[] = [];
    for (const part of line.split(ARROW)) {
      const match = part.match(NODE);
      if (!match) return null;
      if (match[7]) return null; // a {decision} node: keep the real diagram

      const id = match[1]!;
      const label = match[2] ?? match[3] ?? match[4] ?? match[5] ?? match[6];
      if (label) labels.set(id, label.replace(/^"|"$/g, '').trim());
      else if (!labels.has(id)) labels.set(id, id);
      ids.push(id);
    }

    // Each node may lead to one next node only.
    for (let index = 0; index + 1 < ids.length; index++) {
      const from = ids[index]!;
      const to = ids[index + 1]!;
      if (nextOf.has(from) && nextOf.get(from) !== to) return null; // branches
      nextOf.set(from, to);
      incomingCount.set(to, (incomingCount.get(to) ?? 0) + 1);
    }
  }

  if (labels.size < 2 || nextOf.size !== labels.size - 1) return null;
  if ([...incomingCount.values()].some((count) => count > 1)) return null; // merges

  const starts = [...labels.keys()].filter((id) => !incomingCount.has(id));
  if (starts.length !== 1) return null;

  // Walk the chain from its only start; a loop stops the walk early and fails the length check.
  const chain: string[] = [];
  const visited = new Set<string>();
  for (let id: string | undefined = starts[0]; id && !visited.has(id); id = nextOf.get(id)) {
    visited.add(id);
    chain.push(labels.get(id)!);
  }

  return chain.length === labels.size ? chain : null;
}
