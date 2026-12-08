'use client';
import { useStrings } from '@/lib/i18n';
import type { WaitLineProps } from './types';

/**
 * The guide is still being written: a breathing dot and status lines that dissolve into each other (pure CSS, no
 * timers, so nothing else re-renders). Screen readers hear one steady status instead of the changing lines.
 */
export function WaitLine({ lines }: WaitLineProps) {
  const strings = useStrings();

  return (
    <p className="cap g-wait" role="status">
      <span className="breath" aria-hidden="true" />
      <span className="wait-lines rb" aria-hidden="true">
        {lines.map((line, index) => (
          <span key={line} style={{ '--i': index } as React.CSSProperties}>
            {line}
          </span>
        ))}
      </span>
      <span className="sr-only">{strings.writingGuide}</span>
    </p>
  );
}
