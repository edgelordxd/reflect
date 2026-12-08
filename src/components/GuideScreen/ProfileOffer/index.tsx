'use client';
import { useStrings } from '@/lib/i18n';
import { OfferPanel } from '../OfferPanel';
import type { ProfileOfferProps } from './types';

/** "About you" is offered until it is filled in or put off (design system: ProfileOffer). */
export function ProfileOffer({ onFill, onDismiss }: ProfileOfferProps) {
  const strings = useStrings();

  return (
    <OfferPanel
      className="profile-offer"
      icon="user-circle"
      title={strings.profileOfferTitle}
      text={strings.profileOfferText(strings.profileQs.length)}
    >
      <div className="row">
        <button className="btn" onClick={onFill}>
          {strings.fillIn}
        </button>
        <button className="btn sec" onClick={onDismiss}>
          {strings.notNow}
        </button>
      </div>
    </OfferPanel>
  );
}
