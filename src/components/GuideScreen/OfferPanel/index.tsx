import { Icon } from '../../Icon';
import type { OfferPanelProps } from './types';

/* The end of a finished guide: the disclaimer closes the guide, then a labelled divider, then the panels about the app
   (a more detailed version, "About you", "Did it fit?"), all drawn the same way by this panel: icon, title, text,
   actions. */
export function OfferPanel({ className, icon, title, text, live, children }: OfferPanelProps) {
  return (
    <section className={`panel offer ${className} m-enter`} aria-live={live ? 'polite' : undefined}>
      <div className="offer-head">
        <Icon name={icon} size={28} />
        <div>
          <b>{title}</b>
          <p className="cap">{text}</p>
        </div>
      </div>

      {children}
    </section>
  );
}
