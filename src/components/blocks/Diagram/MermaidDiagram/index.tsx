'use client';
import { Icon } from '../../../Icon';
import { SKELETON_HEIGHT } from './constants';
import type { MermaidDiagramProps } from './types';
import { useLogic } from './useLogic';

/** Branches, loops, decisions: drawn by Mermaid in the app's look. */
export function MermaidDiagram({ block }: MermaidDiagramProps) {
  const { svg, failed } = useLogic(block.mermaid);

  // A diagram that cannot be drawn is hidden: its caption still says the point in words.
  if (failed) return <p className="vis-cap alone">{block.caption}</p>;

  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="tree-structure" size={18} />
        {block.title}
      </figcaption>

      {svg ? (
        <div className="diagram m-fade" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <div className="skel-card" style={{ height: SKELETON_HEIGHT }} aria-hidden="true" />
      )}

      <p className="vis-cap">{block.caption}</p>
    </figure>
  );
}
