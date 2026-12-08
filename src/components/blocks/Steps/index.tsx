'use client';
import { useStrings } from '@/lib/i18n';
import { Icon } from '../../Icon';
import { Md } from '../Md';
import type { StepsProps } from './types';

/** Numbered steps with optional minutes and a warning each; the header sums up the time. */
export function Steps({ block }: StepsProps) {
  const strings = useStrings();
  const totalMinutes = block.items.reduce((sum, item) => sum + (item.minutes ?? 0), 0);

  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="footprints" size={18} />
        {block.title}
        {totalMinutes > 0 && (
          <span className="vis-meta">
            <Icon name="clock" size={16} />~{strings.min(Math.round(totalMinutes))}
          </span>
        )}
      </figcaption>

      <ol className="steps">
        {block.items.map((item, index) => (
          <li key={index} className="step">
            <span className="step-n">{index + 1}</span>
            <div className="step-body prose">
              <b className="step-title">
                {item.title}
                {item.minutes ? <span className="xp">{strings.min(item.minutes)}</span> : null}
              </b>
              <Md text={item.md} />
              {item.warning && (
                <p className="step-warn">
                  <Icon name="warning" size={18} />
                  {item.warning}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}
