'use client';
import { useStrings } from '@/lib/i18n';
import { Icon } from '../../Icon';
import { OfferPanel } from '../OfferPanel';
import type { FitPanelProps } from './types';

/** "Did it fit?": a simpler version, the other shape (plan or one guide), or a new guide. */
export function FitPanel({ onSimpler, alternative, onNew }: FitPanelProps) {
  const strings = useStrings();

  return (
    <OfferPanel className="fit" icon="arrow-clockwise" title={strings.fitTitle} text={strings.fitText}>
      <div className="row">
        {onSimpler && (
          <button className="btn sec" onClick={onSimpler}>
            {strings.simpler}
          </button>
        )}
        {alternative && (
          <button className="btn sec" onClick={alternative.onClick}>
            {alternative.label}
          </button>
        )}
        <button className="btn sec has-ic" onClick={onNew}>
          <Icon name="pencil-simple" /> {strings.newGuide}
        </button>
      </div>
    </OfferPanel>
  );
}
