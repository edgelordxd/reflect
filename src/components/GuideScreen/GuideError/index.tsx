'use client';
import { useStrings } from '@/lib/i18n';
import { Icon } from '../../Icon';
import type { GuideErrorProps } from './types';

/** The guide stopped or never started: what happened, what was kept, and a retry. */
export function GuideError({ message, kept, onRetry }: GuideErrorProps) {
  const strings = useStrings();

  return (
    <div className="panel notice m-enter" role="alert">
      <Icon name="warning" size={22} />
      <div>
        <b>{message}</b>
        <p className="cap">{kept ? strings.keptAbove : strings.keptAnswers}</p>
      </div>
      <button className="btn" onClick={onRetry}>
        <Icon name="arrow-clockwise" /> {strings.tryAgain}
      </button>
    </div>
  );
}
