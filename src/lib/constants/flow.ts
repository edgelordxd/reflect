/** One Mermaid node: its id and an optional label in any bracket shape. Group 7 is a {decision}. */
export const NODE = /^([A-Za-z0-9_]+)\s*(?:\(\[(.*?)\]\)|\[\[(.*?)\]\]|\[(.*?)\]|\(\((.*?)\)\)|\((.*?)\)|(\{.*?\}))?$/;

/** Any arrow, with its optional |edge label|: A[x] -->|yes| B[y] --> C */
export const ARROW = /\s*(?:-->|---|-\.->|==>|--\s[^-]*-->)\s*(?:\|[^|]*\|)?\s*/;

/** Lines that style the chart instead of adding steps. */
export const STYLE_LINE = /^(classDef|class|style|linkStyle|subgraph|end|%%|click)\b/;
