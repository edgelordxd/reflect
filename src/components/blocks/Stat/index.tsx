import type { StatProps } from './types';

/** A key number card (design system: Stat): what it is, the big value, a caption, the rows it is made of, a footnote. */
export function Stat({ block }: StatProps) {
  return (
    <figure className="panel vis stat">
      <figcaption className="stat-title">{block.title}</figcaption>
      <p className="stat-value">{block.value}</p>
      {block.caption && <p className="vis-cap">{block.caption}</p>}

      {block.rows.length > 0 && (
        <dl className="stat-rows">
          {block.rows.map((row, index) => (
            <div key={index} className="stat-row">
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {block.note && <p className="stat-note">{block.note}</p>}
    </figure>
  );
}
