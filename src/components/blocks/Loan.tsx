'use client';
import { useState } from 'react';
import type { BlockOf } from '@/lib/schema';
import { Icon } from '../Icon';

/** Standard annuity schedule, summed per year. The model only picks the inputs; the numbers are computed here. */
export function schedule(principal: number, ratePct: number, years: number) {
  const n = years * 12,
    r = ratePct / 100 / 12;
  const monthly = r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));
  const perYear: { interest: number; principal: number }[] = [];
  let balance = principal;
  for (let y = 0; y < years; y++) {
    let interest = 0,
      paid = 0;
    for (let m = 0; m < 12; m++) {
      const i = balance * r;
      interest += i;
      paid += monthly - i;
      balance -= monthly - i;
    }
    perYear.push({ interest, principal: paid });
  }
  return { monthly, total: monthly * n, interest: monthly * n - principal, perYear };
}

const money = (v: number, c: string) => `${c}${Math.round(v).toLocaleString('en-US')}`;

function Stepper({
  label,
  value,
  step,
  min,
  max,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  min: number;
  max: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="loan-ctl">
      <span className="cap">{label}</span>
      <div className="stepper">
        <button
          aria-label={`Less ${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, +(value - step).toFixed(2)))}
        >
          −
        </button>
        <output>
          {value}
          {unit}
        </output>
        <button
          aria-label={`More ${label}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, +(value + step).toFixed(2)))}
        >
          +
        </button>
      </div>
    </div>
  );
}

export function Loan({ b }: { b: BlockOf<'loan'> }) {
  const [rate, setRate] = useState(b.ratePct);
  const [years, setYears] = useState(b.years);
  const s = schedule(b.principal, rate, years);
  const maxYear = Math.max(...s.perYear.map((y) => y.interest + y.principal));
  const flip = s.perYear.findIndex((y) => y.principal > y.interest);

  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="calculator" size={18} />
        {b.title}
      </figcaption>
      <div className="kpis">
        <div>
          <span className="cap">Monthly</span>
          <b className="kpi">{money(s.monthly, b.currency)}</b>
        </div>
        <div>
          <span className="cap">Interest in total</span>
          <b className="kpi">{money(s.interest, b.currency)}</b>
        </div>
      </div>
      <div
        className="loan-chart"
        role="img"
        aria-label={`Each year's payments split into interest and principal over ${years} years`}
      >
        {s.perYear.map((y, i) => (
          <span key={i} className="loan-col" style={{ height: `${((y.interest + y.principal) / maxYear) * 100}%` }}>
            <i className="loan-int" style={{ flexGrow: y.interest }} />
            <i className="loan-pr" style={{ flexGrow: y.principal }} />
          </span>
        ))}
      </div>
      <div className="loan-legend">
        <span>
          <i className="loan-int" /> Interest
        </span>
        <span>
          <i className="loan-pr" /> Pays off the loan
        </span>
        <span className="cap">Years 1–{years}</span>
      </div>
      <div className="loan-ctls">
        <Stepper label="Rate" value={rate} step={0.25} min={0} max={20} unit="%" onChange={setRate} />
        <Stepper label="Years" value={years} step={5} min={5} max={40} unit="" onChange={setYears} />
      </div>
      <p className="vis-cap">
        {flip > 0 ? `From year ${flip + 1} most of each payment lowers the debt. ` : ''}
        {b.caption}
      </p>
    </figure>
  );
}
