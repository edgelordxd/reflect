'use client';
import { useEffect, useId, useState } from 'react';
import type { BlockOf } from '@/lib/schema';
import { Icon } from '../Icon';
import { linearChain } from '@/lib/flow';

/** Resolves a CSS colour expression (tokens use var() and color-mix) to rgb() for Mermaid's theme. */
function cssColor(expr: string) {
  const el = document.createElement('span');
  el.style.color = expr;
  document.body.appendChild(el);
  const c = getComputedStyle(el).color;
  el.remove();
  // color-mix() resolves to "color(srgb r g b)", which Mermaid cannot read: turn it into hex.
  const m = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/);
  if (!m) return c;
  return (
    '#' +
    m
      .slice(1, 4)
      .map((v) =>
        Math.round(+v * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}

let ready: Promise<typeof import('mermaid').default> | null = null;
function loadMermaid() {
  // Mermaid is big: load it only when the first diagram arrives.
  ready ??= import('mermaid').then(({ default: m }) => {
    m.initialize({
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
    return m;
  });
  return ready;
}

/** Labels with quotes or brackets are the most common reason a model's Mermaid fails to parse. */
function tidy(src: string) {
  return src.replace(/\[([^\]]*)\]/g, (_, label: string) => `[${label.replace(/[()"]/g, '')}]`);
}

export function Diagram({ b }: { b: BlockOf<'diagram'> }) {
  const chain = linearChain(b.mermaid);
  return chain ? <Flow b={b} chain={chain} /> : <MermaidDiagram b={b} />;
}

/** A straight chain of steps: drawn with the app's own numbered steps instead of a column of boxes. */
function Flow({ b, chain }: { b: BlockOf<'diagram'>; chain: string[] }) {
  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="tree-structure" size={18} />
        {b.title}
      </figcaption>
      <ol className="steps flow">
        {chain.map((label, i) => (
          <li key={i} className="step">
            <span className="step-n">{i + 1}</span>
            <b className="step-title">{label}</b>
          </li>
        ))}
      </ol>
      {b.caption && <p className="vis-cap">{b.caption}</p>}
    </figure>
  );
}

function MermaidDiagram({ b }: { b: BlockOf<'diagram'> }) {
  const id = 'd' + useId().replace(/[^a-z0-9]/gi, '');
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const m = await loadMermaid();
      // Decisions as pills instead of big diamonds: same meaning (the label ends in "?"), far more compact on a phone.
      const pills = b.mermaid.replace(/\b([A-Za-z0-9_]+)\{([^{}]*)\}/g, '$1([$2])');
      for (const src of [pills, tidy(pills), b.mermaid]) {
        try {
          const { svg } = await m.render(id + Math.random().toString(36).slice(2, 6), src);
          if (alive) setSvg(svg);
          return;
        } catch (err) {
          // Try the tidied source, then the original, then give up.
          console.warn('[diagram] mermaid could not parse', String(err).slice(0, 80));
        }
      }
      if (alive) setFailed(true);
    })();
    return () => {
      alive = false;
    };
  }, [b.mermaid, id]);

  // A diagram that cannot be drawn is hidden: its caption still says the point in words.
  if (failed) return <p className="vis-cap alone">{b.caption}</p>;

  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="tree-structure" size={18} />
        {b.title}
      </figcaption>
      {svg ? (
        <div className="diagram m-fade" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <div className="skel-card" style={{ height: 220 }} aria-hidden="true" />
      )}
      <p className="vis-cap">{b.caption}</p>
    </figure>
  );
}
