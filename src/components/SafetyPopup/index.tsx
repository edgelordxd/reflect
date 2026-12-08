'use client';
import { createPortal } from 'react-dom';
import { Icon } from '../Icon';
import type { SafetyPopupProps } from './types';
import { useLogic } from './useLogic';

/** Works across Ukraine and the EU and reaches every service (ambulance, fire, police). */
const EMERGENCY_NUMBER = '112';

/**
 * A safety warning shown over the page, so it is the first thing the person reads. Closed only by "Got it"
 * (or Escape): a stray tap on the dimmed page must not dismiss it.
 */
export function SafetyPopup({ title, children, onClose, call = false }: SafetyPopupProps) {
  const { strings, card, mounted } = useLogic(onClose);

  if (!mounted) return null;

  // Portal: guide blocks sit inside animated (transformed) parents, where position: fixed would not cover the screen.
  return createPortal(
    <div className="safety-pop" role="alertdialog" aria-modal="true" aria-labelledby="safety-title">
      <div ref={card} className="safety-card" tabIndex={-1}>
        <div className="safety-body">
          <div className="safety-head">
            <span className="safety-ic">
              <Icon name="shield-warning" size={60} />
            </span>
            <b id="safety-title">{title}</b>
          </div>
          <div className="safety-text prose">{children}</div>
        </div>

        {call ? (
          <div className="safety-acts">
            <a className="btn has-ic" href={`tel:${EMERGENCY_NUMBER}`}>
              <Icon name="phone-bold" /> {strings.callEmergency}
            </a>
            <button className="btn sec" onClick={onClose}>
              {strings.gotIt}
            </button>
          </div>
        ) : (
          <button className="btn" onClick={onClose}>
            {strings.gotIt}
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
}
