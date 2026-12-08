import { formatValue } from '../format';
import { AXIS_Y, HEIGHT, PADDING, WIDTH } from './constants';
import { lineGeometry } from './geometry';
import type { LineChartProps } from './types';

/** A line over time, with the area under it shaded and a few values and labels. */
export function LineChart({ block }: LineChartProps) {
  const { points } = block;
  const { xOf, yOf, linePath, areaPath, showsLabel } = lineGeometry(points.map((point) => point.value));
  const lastIndex = points.length - 1;
  const description = points.map((point) => `${point.label} ${point.value} ${block.unit}`).join(', ');

  return (
    <svg className="line" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`${block.title}: ${description}`}>
      <defs>
        <linearGradient id="lg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity=".28" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <line x1={PADDING.left} x2={WIDTH - PADDING.right} y1={AXIS_Y} y2={AXIS_Y} stroke="var(--row-sep)" />
      <path d={areaPath} fill="url(#lg)" />
      <path
        d={linePath}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {points.map((point, index) => (
        <g key={index}>
          <circle cx={xOf(index)} cy={yOf(point.value)} r="3.5" fill="#fff" stroke="var(--accent)" strokeWidth="2" />

          {showsLabel(index) ? (
            <>
              <text x={xOf(index)} y={yOf(point.value) - 8} textAnchor="middle" className="line-val">
                {formatValue(point.value)}
              </text>
              <text
                x={xOf(index)}
                y={HEIGHT - 10}
                textAnchor={index === 0 ? 'start' : index === lastIndex ? 'end' : 'middle'}
                className="line-lab"
              >
                {point.label}
              </text>
            </>
          ) : null}
        </g>
      ))}
    </svg>
  );
}
