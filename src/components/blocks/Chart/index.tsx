import { Icon } from '../../Icon';
import { BarChart } from './BarChart';
import { LineChart } from './LineChart';
import type { ChartProps } from './types';
import { MIN_LINE_POINTS } from './constants';

/** A line for a trend of more than two points, bars for everything else. */
export function Chart({ block }: ChartProps) {
  const isLine = block.kind === 'line';

  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="chart-bar" size={18} />
        {block.title}
        {isLine && block.unit && <span className="vis-meta">{block.unit}</span>}
      </figcaption>

      {isLine && block.points.length >= MIN_LINE_POINTS ? <LineChart block={block} /> : <BarChart block={block} />}

      <p className="vis-cap">{block.caption}</p>
    </figure>
  );
}
