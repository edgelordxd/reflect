'use client';
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';
import { useT } from '@/lib/i18n';

/** Works across Ukraine and the EU and reaches every service (ambulance, fire, police). */
const EMERGENCY = '112';

const noop = () => () => {};
const yes = () => true;
const no = () => false;

/**
 * A safety warning shown over the page, so it is the first thing the person reads. Closed only by "Got it"
 * (or Escape): a stray tap on the dimmed page must not dismiss it.
 */
export function SafetyPopup({
  title,
  children,
  onClose,
  call = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  /** Emergency (design system: EmergencyPopup): a one-tap tel:112 call above "Got it". A site cannot start the
      phone's own Emergency SOS, but tel: opens the dialer with the number ready. Calling does not close the popup. */
  call?: boolean;
}) {
  const s = useT();
  const card = useRef<HTMLDivElement>(null);
  // False during server rendering (no document to portal into), true in the browser.
  const mounted = useSyncExternalStore(noop, yes, no);
  useEffect(() => {
    if (!mounted) return;
    card.current?.focus({ preventScroll: true });
    // Blurs the page itself as well (CSS html[data-safety]): backdrop-filter alone left some layers sharp.
    document.documentElement.dataset.safety = '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      delete document.documentElement.dataset.safety;
    };
  }, [mounted, onClose]);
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
            <a className="btn has-ic" href={`tel:${EMERGENCY}`}>
              <Icon name="phone-bold" /> {s.callEmergency}
            </a>
            <button className="btn sec" onClick={onClose}>
              {s.gotIt}
            </button>
          </div>
        ) : (
          <button className="btn" onClick={onClose}>
            {s.gotIt}
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
}
