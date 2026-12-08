import { Icon } from '../../Icon';
import type { ChecklistProps } from './types';

/** A plain numbered list (ticking items gave nothing, so no checkboxes). */
export function Checklist({ block }: ChecklistProps) {
  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="list-numbers" size={18} />
        {block.title}
      </figcaption>

      <ol className="nlist">
        {block.items.map((item, index) => (
          <li key={index}>
            <span className="nlist-n">{index + 1}</span>
            <span className="nlist-txt">
              {item.label}
              {item.note && <small>{item.note}</small>}
            </span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
