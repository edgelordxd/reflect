import { Icon } from '../../Icon';
import type { TableProps } from './types';

/** Wide screens: a real table. Phones: each row becomes a small card, no sideways scrolling. */
export function Table({ block }: TableProps) {
  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="table" size={18} />
        {block.title}
      </figcaption>

      <table className={`tbl${block.columns.length === 2 ? ' two' : ''}`}>
        <thead>
          <tr>
            {block.columns.map((column, index) => (
              <th key={index}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {block.columns.map((column, columnIndex) => (
                // data-col is the label each cell shows on a phone, where rows become cards.
                <td key={columnIndex} data-col={column}>
                  {row[columnIndex] ?? ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {block.caption && <p className="vis-cap">{block.caption}</p>}
    </figure>
  );
}
