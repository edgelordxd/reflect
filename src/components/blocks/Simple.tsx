'use client';
import { useCallback, useContext, useState } from 'react';
import type { BlockOf } from '@/lib/schema';
import { Icon, type IconName } from '../Icon';
import { Md } from '../Md';
import { SafetyPopup } from '../SafetyPopup';
import { GuideIdContext } from '../guide-context';
import { loadChecks, saveChecks } from '@/lib/store';
import { useT } from '@/lib/i18n';

const CHECK = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" />
  </svg>
);

export function TextBlock({ b }: { b: BlockOf<'text'> }) {
  return (
    <div className="prose rb-kids">
      <Md text={b.md} />
    </div>
  );
}

const TONE: Record<Exclude<BlockOf<'callout'>['tone'], 'safety'>, IconName> = { tip: 'lightbulb', note: 'info' };

// Safety callouts already shown as a popup in this visit: switching tabs remounts blocks, the popup must not return.
const shownSafety = new Set<string>();

/** A safety callout is shown only as a popup over the page (user 2026-12-08), never as a block in the guide. */
function SafetyCallout({ b }: { b: BlockOf<'callout'> }) {
  const guideId = useContext(GuideIdContext);
  const key = `${guideId ?? ''}:${b.title}`;
  const [pop, setPop] = useState(() => !shownSafety.has(key));
  const close = useCallback(() => {
    shownSafety.add(key);
    setPop(false);
  }, [key]);
  if (!pop) return null;
  return (
    <SafetyPopup title={b.title} onClose={close}>
      <Md text={b.md} />
    </SafetyPopup>
  );
}

export function Callout({ b }: { b: BlockOf<'callout'> }) {
  if (b.tone === 'safety') return <SafetyCallout b={b} />;
  return (
    <aside className={`callout ${b.tone}`}>
      <Icon name={TONE[b.tone]} size={22} />
      <div className="prose">
        <b className="callout-title">{b.title}</b>
        <Md text={b.md} />
      </div>
    </aside>
  );
}

export function Checklist({ b, index }: { b: BlockOf<'checklist'>; index?: number }) {
  // Ticks are kept with the guide (localStorage), so they survive switching tabs and reopening it.
  const guideId = useContext(GuideIdContext);
  const keep = guideId != null && index != null;
  const [done, setDoneState] = useState<boolean[]>(() => (keep ? loadChecks(guideId, index) : []));
  const setDone = (f: (d: boolean[]) => boolean[]) =>
    setDoneState((d) => {
      const next = f(d);
      if (keep) saveChecks(guideId, index, next);
      return next;
    });
  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="list-checks" size={18} />
        {b.title}
      </figcaption>
      <div className="list">
        {b.items.map((it, i) => (
          <button
            key={i}
            className={`item${done[i] ? ' on' : ''}`}
            aria-pressed={!!done[i]}
            onClick={() => setDone((d) => Object.assign([...d], { [i]: !d[i] }))}
          >
            <span className={`box${done[i] ? ' m-check' : ''}`}>{CHECK}</span>
            <span className="txt">
              <b>{it.label}</b>
              {it.note && <small>{it.note}</small>}
            </span>
          </button>
        ))}
      </div>
    </figure>
  );
}

export function Steps({ b }: { b: BlockOf<'steps'> }) {
  const s = useT();
  const total = b.items.reduce((s, it) => s + (it.minutes ?? 0), 0);
  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="footprints" size={18} />
        {b.title}
        {total > 0 && (
          <span className="vis-meta">
            <Icon name="clock" size={16} />~{s.min(Math.round(total))}
          </span>
        )}
      </figcaption>
      <ol className="steps">
        {b.items.map((it, i) => (
          <li key={i} className="step">
            <span className="step-n">{i + 1}</span>
            <div className="step-body prose">
              <b className="step-title">
                {it.title}
                {it.minutes ? <span className="xp">{s.min(it.minutes)}</span> : null}
              </b>
              <Md text={it.md} />
              {it.warning && (
                <p className="step-warn">
                  <Icon name="warning" size={18} />
                  {it.warning}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function Table({ b }: { b: BlockOf<'table'> }) {
  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="table" size={18} />
        {b.title}
      </figcaption>
      {/* Wide screens: a real table. Phones: each row becomes a small card, no sideways scrolling. */}
      <table className={`tbl${b.columns.length === 2 ? ' two' : ''}`}>
        <thead>
          <tr>
            {b.columns.map((c, i) => (
              <th key={i}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {b.rows.map((r, i) => (
            <tr key={i}>
              {b.columns.map((c, j) => (
                <td key={j} data-col={c}>
                  {r[j] ?? ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {b.caption && <p className="vis-cap">{b.caption}</p>}
    </figure>
  );
}
