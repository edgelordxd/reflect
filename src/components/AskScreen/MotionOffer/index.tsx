'use client';
import { useStrings } from '@/lib/i18n';
import { Icon } from '../../Icon';
import type { MotionOfferProps } from './types';

/** First visit: says the background moves and offers to turn the motion off (design system: MotionOffer). */
export function MotionOffer({ leaving, onClose }: MotionOfferProps) {
  const strings = useStrings();

  return (
    <div className={`bg-offer ${leaving ? 'm-leave' : 'm-enter'}`} role="region" aria-label={strings.animatedBg}>
      <Icon name="waves" size={20} />
      <span className="grow">{strings.movingBgOffer}</span>
      <button className="btn sec" onClick={() => onClose(true)}>
        {strings.turnOff}
      </button>

      {/* 5 s countdown ring instead of a cross; a tap on it also keeps the motion. */}
      <button className="close timer" aria-label={strings.keepMoving} onClick={() => onClose(false)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle className="track" cx="12" cy="12" r="10" />
          <circle className="run" cx="12" cy="12" r="10" pathLength="1" />
        </svg>
      </button>
    </div>
  );
}
