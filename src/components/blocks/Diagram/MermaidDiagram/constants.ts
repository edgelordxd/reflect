/** The placeholder's height while Mermaid loads and draws, in pixels (about a small diagram). */
export const SKELETON_HEIGHT = 220;

/** Flowchart layout: soft curves, roomy nodes, sized to the card. */
export const FLOWCHART_LAYOUT = {
  curve: 'basis',
  padding: 14,
  nodeSpacing: 28,
  rankSpacing: 40,
  useMaxWidth: true,
} as const;

/** How much of a parse error goes to the log. */
export const LOG_PREVIEW = 80;
