import { Icon } from '../../../Icon';
import type { FlowStepsProps } from './types';

/** A straight chain of steps: drawn with the app's own numbered steps instead of a column of boxes. */
export function FlowSteps({ block, chain }: FlowStepsProps) {
  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="tree-structure" size={18} />
        {block.title}
      </figcaption>

      <ol className="steps flow">
        {chain.map((label, index) => (
          <li key={index} className="step">
            <span className="step-n">{index + 1}</span>
            <b className="step-title">{label}</b>
          </li>
        ))}
      </ol>

      {block.caption && <p className="vis-cap">{block.caption}</p>}
    </figure>
  );
}
