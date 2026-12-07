import type { BlockOf } from '@/lib/schema';
import { Icon } from '../Icon';

const fmt = (v: number) =>
  Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-US') : String(Math.round(v * 100) / 100);

/** Horizontal bars: long labels stay readable on a 390px phone. */
function Bars({ b }: { b: BlockOf<'chart'> }) {
  const max = Math.max(...b.points.map((p) => p.value), 0) || 1;
  return (
    <div className="bars" role="list">
      {b.points.map((p, i) => (
        <div key={i} className="bar-row m-enter" style={{ '--i': i } as React.CSSProperties} role="listitem">
          <span className="bar-label">{p.label}</span>
          <span className="bar-track">
            <i style={{ transform: `scaleX(${Math.max(p.value, 0) / max})` }} />
          </span>
          <span className="bar-val">
            {fmt(p.value)}
            <small> {b.unit}</small>
          </span>
        </div>
      ))}
    </div>
  );
}

function Line({ b }: { b: BlockOf<'chart'> }) {
  const W = 320,
    H = 160,
    P = { l: 8, r: 8, t: 16, b: 28 };
  const vals = b.points.map((p) => p.value);
  const min = Math.min(...vals, 0),
    max = Math.max(...vals) || 1;
  const x = (i: number) => P.l + (i * (W - P.l - P.r)) / (b.points.length - 1);
  const y = (v: number) => P.t + (1 - (v - min) / (max - min || 1)) * (H - P.t - P.b);
  const d = b.points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const area = `${d} L${x(b.points.length - 1)},${H - P.b} L${x(0)},${H - P.b} Z`;
  const every = Math.ceil(b.points.length / 6); // at most ~6 x labels on a phone
  return (
    <svg
      className="line"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${b.title}: ${b.points.map((p) => `${p.label} ${p.value} ${b.unit}`).join(', ')}`}
    >
      <defs>
        <linearGradient id="lg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity=".28" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1={P.l} x2={W - P.r} y1={H - P.b} y2={H - P.b} stroke="var(--row-sep)" />
      <path d={area} fill="url(#lg)" />
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {b.points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.value)} r="3.5" fill="#fff" stroke="var(--accent)" strokeWidth="2" />
          {i % every === 0 || i === b.points.length - 1 ? (
            <>
              <text x={x(i)} y={y(p.value) - 8} textAnchor="middle" className="line-val">
                {fmt(p.value)}
              </text>
              <text
                x={x(i)}
                y={H - 10}
                textAnchor={i === 0 ? 'start' : i === b.points.length - 1 ? 'end' : 'middle'}
                className="line-lab"
              >
                {p.label}
              </text>
            </>
          ) : null}
        </g>
      ))}
    </svg>
  );
}

export function Chart({ b }: { b: BlockOf<'chart'> }) {
  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="chart-bar" size={18} />
        {b.title}
        {b.kind === 'line' && b.unit && <span className="vis-meta">{b.unit}</span>}
      </figcaption>
      {b.kind === 'line' && b.points.length > 2 ? <Line b={b} /> : <Bars b={b} />}
      <p className="vis-cap">{b.caption}</p>
    </figure>
  );
}
