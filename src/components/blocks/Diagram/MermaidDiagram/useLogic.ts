'use client';
import { useEffect, useId, useState } from 'react';
import { loadMermaid, sourcesToTry } from './mermaid';
import { LOG_PREVIEW } from '@/lib/constants';

/** Renders the diagram to SVG, trying simpler versions of the source until one parses. */
export function useLogic(source: string) {
  const diagramId = 'd' + useId().replace(/[^a-z0-9]/gi, '');
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const mermaid = await loadMermaid();

      for (const attempt of sourcesToTry(source)) {
        try {
          // A fresh id per attempt, so two attempts never share an element id.
          const rendered = await mermaid.render(diagramId + Math.random().toString(36).slice(2, 6), attempt);
          if (mounted) setSvg(rendered.svg);
          return;
        } catch (error) {
          console.warn('[diagram] mermaid could not parse', String(error).slice(0, LOG_PREVIEW));
        }
      }

      if (mounted) setFailed(true);
    })();

    return () => {
      mounted = false;
    };
  }, [source, diagramId]);

  return { svg, failed };
}
