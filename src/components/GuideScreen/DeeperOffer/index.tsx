'use client';
import { useStrings } from '@/lib/i18n';
import { Icon } from '../../Icon';
import { OfferPanel } from '../OfferPanel';
import type { DeeperOfferProps } from './types';

/** The follow-up round. The count shows once the model has chosen it (1-3). */
export function DeeperOffer({ count, waiting, onOpen }: DeeperOfferProps) {
  const strings = useStrings();

  return (
    <OfferPanel
      className="deeper"
      live
      icon="book-open-text"
      title={strings.deeperTitle}
      text={count ? strings.deeperText(count) : strings.deeperTextLoading}
    >
      <button className="btn has-ic" aria-busy={waiting} disabled={waiting} onClick={onOpen}>
        {waiting ? <span className="spin" aria-hidden="true" /> : <Icon name="sparkle" />}
        {count ? strings.answerMore(count) : strings.askMore}
      </button>
    </OfferPanel>
  );
}
