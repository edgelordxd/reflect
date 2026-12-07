/**
 * Reads a Mermaid flowchart and, when it is one straight chain (no branches, no decisions), returns its labels in
 * order. Such a chain reads better as the app's own numbered steps than as a column of boxes.
 */
export function linearChain(src: string): string[] | null {
  const lines = src
    .split(/\n|;/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length || !/^(flowchart|graph)\b/i.test(lines[0]!)) return null;
  const labels = new Map<string, string>();
  const next = new Map<string, string>();
  const incoming = new Map<string, number>();
  const NODE = /^([A-Za-z0-9_]+)\s*(?:\(\[(.*?)\]\)|\[\[(.*?)\]\]|\[(.*?)\]|\(\((.*?)\)\)|\((.*?)\)|(\{.*?\}))?$/;
  for (const line of lines.slice(1)) {
    if (/^(classDef|class|style|linkStyle|subgraph|end|%%|click)\b/.test(line)) {
      if (/^(subgraph)\b/.test(line)) return null;
      continue;
    }
    // Split on any arrow, dropping edge labels: A[x] -->|yes| B[y] --> C
    const parts = line.split(/\s*(?:-->|---|-\.->|==>|--\s[^-]*-->)\s*(?:\|[^|]*\|)?\s*/);
    const ids: string[] = [];
    for (const part of parts) {
      const m = part.match(NODE);
      if (!m) return null;
      if (m[7]) return null; // a {decision} node: keep the real diagram
      const id = m[1]!;
      const label = m[2] ?? m[3] ?? m[4] ?? m[5] ?? m[6];
      if (label) labels.set(id, label.replace(/^"|"$/g, '').trim());
      else if (!labels.has(id)) labels.set(id, id);
      ids.push(id);
    }
    for (let i = 0; i + 1 < ids.length; i++) {
      const a = ids[i]!;
      const b = ids[i + 1]!;
      if (next.has(a) && next.get(a) !== b) return null; // branches
      next.set(a, b);
      incoming.set(b, (incoming.get(b) ?? 0) + 1);
    }
  }
  if (labels.size < 2 || next.size !== labels.size - 1) return null;
  if ([...incoming.values()].some((n) => n > 1)) return null; // merges
  const starts = [...labels.keys()].filter((id) => !incoming.has(id));
  if (starts.length !== 1) return null;
  const out: string[] = [];
  const seen = new Set<string>();
  for (let id: string | undefined = starts[0]; id && !seen.has(id); id = next.get(id)) {
    seen.add(id);
    out.push(labels.get(id)!);
  }
  return out.length === labels.size ? out : null;
}
