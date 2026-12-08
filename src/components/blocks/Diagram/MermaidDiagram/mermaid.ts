/* Loading Mermaid and preparing the model's diagram source for it. Browser only, no React. */

/** Resolves a CSS colour expression (tokens use var() and color-mix) to rgb() or hex for Mermaid's theme. */
function cssColor(expression: string) {
  const probe = document.createElement('span');
  probe.style.color = expression;
  document.body.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();

  // color-mix() resolves to "color(srgb r g b)", which Mermaid cannot read: turn it into hex.
  const srgb = computed.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/);
  if (!srgb) return computed;

  const toHex = (channel: string) =>
    Math.round(+channel * 255)
      .toString(16)
      .padStart(2, '0');
  return '#' + srgb.slice(1, 4).map(toHex).join('');
}

let mermaidReady: Promise<typeof import('mermaid').default> | null = null;

/** Mermaid is big: it is loaded only when the first diagram arrives, and set up once. */
export function loadMermaid() {
  mermaidReady ??= import('mermaid').then(({ default: mermaid }) => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      fontFamily: getComputedStyle(document.body).fontFamily,
      flowchart: { curve: 'basis', padding: 14, nodeSpacing: 28, rankSpacing: 40, useMaxWidth: true },

      // App look: white frosted nodes (opacity and corners come from .diagram in app.css), ink text, soft grey lines.
      themeVariables: {
        fontSize: '15px',
        primaryColor: '#ffffff',
        primaryBorderColor: '#ffffff',
        primaryTextColor: cssColor('var(--ink)'),
        secondaryColor: '#ffffff',
        tertiaryColor: '#ffffff',
        lineColor: cssColor('var(--muted)'),
        edgeLabelBackground: '#ffffff',
        clusterBkg: '#ffffff',
      },
    });
    return mermaid;
  });

  return mermaidReady;
}

/** Labels with quotes or brackets are the most common reason a model's Mermaid fails to parse. */
function tidy(source: string) {
  return source.replace(/\[([^\]]*)\]/g, (_, label: string) => `[${label.replace(/[()"]/g, '')}]`);
}

/**
 * The sources to try, best first. Decisions become pills instead of big diamonds: same meaning (the label ends in
 * "?"), far more compact on a phone. Then the tidied version, then the model's original.
 */
export function sourcesToTry(source: string) {
  const withPills = source.replace(/\b([A-Za-z0-9_]+)\{([^{}]*)\}/g, '$1([$2])');
  return [withPills, tidy(withPills), source];
}
