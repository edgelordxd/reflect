'use client';
import { useStrings } from '@/lib/i18n';
import type { StepperProps } from './types';

/** − value + : big touch targets instead of a slider, which is hard to hit on a phone. */
export function Stepper({ label, value, step, min, max, unit, onChange }: StepperProps) {
  const strings = useStrings();

  // toFixed(2) drops float noise like 4.749999 after a few steps of 0.25.
  const decrease = () => onChange(Math.max(min, +(value - step).toFixed(2)));
  const increase = () => onChange(Math.min(max, +(value + step).toFixed(2)));

  return (
    <div className="loan-ctl">
      <span className="cap">{label}</span>
      <div className="stepper">
        <button aria-label={strings.less(label)} disabled={value <= min} onClick={decrease}>
          −
        </button>
        <output>
          {value}
          {unit}
        </output>
        <button aria-label={strings.more(label)} disabled={value >= max} onClick={increase}>
          +
        </button>
      </div>
    </div>
  );
}
