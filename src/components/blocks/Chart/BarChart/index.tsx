import { formatValue } from '../format';
import type { BarChartProps } from './types';

/** Horizontal bars: long labels stay readable on a 390px phone. */
export function BarChart({ block }: BarChartProps) {
  const maxValue = Math.max(...block.points.map((point) => point.value), 0) || 1;

  return (
    <div className="bars" role="list">
      {block.points.map((point, index) => (
        <div key={index} className="bar-row m-enter" style={{ '--i': index } as React.CSSProperties} role="listitem">
          <span className="bar-label">{point.label}</span>
          <span className="bar-track">
            <i style={{ transform: `scaleX(${Math.max(point.value, 0) / maxValue})` }} />
          </span>
          <span className="bar-val">
            {formatValue(point.value)}
            <small> {block.unit}</small>
          </span>
        </div>
      ))}
    </div>
  );
}
