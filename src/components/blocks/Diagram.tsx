'use client';
import { useEffect, useId, useState } from 'react';
import type { BlockOf } from '@/lib/schema';
import { Icon } from '../Icon';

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
      flowchart: { curve: 'basis', padding: 12, nodeSpacing: 28, rankSpacing: 36, useMaxWidth: true },
      themeVariables: {
        fontSize: '15px',
        primaryColor: cssColor('var(--t100)'),
        primaryBorderColor: cssColor('var(--t400)'),
        primaryTextColor: cssColor('var(--ink)'),
        lineColor: cssColor('var(--t500)'),
        edgeLabelBackground: '#ffffff',
        tertiaryColor: '#ffffff',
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
  const id = 'd' + useId().replace(/[^a-z0-9]/gi, '');
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const m = await loadMermaid();
      for (const src of [b.mermaid, tidy(b.mermaid)]) {
        try {
          const { svg } = await m.render(id + Math.random().toString(36).slice(2, 6), src);
          if (alive) setSvg(svg);
          return;
        } catch {
          /* try the tidied source, then give up */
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
        <div className="m-skel" style={{ height: 220 }} />
      )}
      <p className="vis-cap">{b.caption}</p>
    </figure>
  );
}
