'use client';
import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import { useT } from '@/lib/i18n';

/* The end of a finished guide: the disclaimer closes the guide, then a labelled divider, then the panels about the app
   (a more detailed version, "About you", "Did it fit?"), all drawn the same way: icon, title, text, actions. */

/** The last line of the guide and the divider that says what follows is not part of it. */
export function GuideEnd() {
  const s = useT();
  return (
    <>
      <p className="cap disclaimer">{s.disclaimer}</p>
      <div className="end-sep" role="separator" aria-label={s.beyondGuide}>
        <span>{s.beyondGuide}</span>
      </div>
    </>
  );
}

function Offer({
  className,
  icon,
  title,
  text,
  live,
  children,
}: {
  className: string;
  /** The text changes while it is on screen (the follow-up count arrives later). */
  live?: boolean;
  icon: IconName;
  title: string;
  text: string;
  children: ReactNode;
}) {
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

/** The follow-up round. The count shows once the model has chosen it (1-3). */
export function DeeperOffer({ count, waiting, onOpen }: { count?: number; waiting: boolean; onOpen: () => void }) {
  const s = useT();
  return (
    <Offer
      className="deeper"
      live
      icon="book-open-text"
      title={s.deeperTitle}
      text={count ? s.deeperText(count) : s.deeperTextLoading}
    >
      <button className="btn has-ic" aria-busy={waiting} disabled={waiting} onClick={onOpen}>
        {waiting ? <span className="spin" aria-hidden="true" /> : <Icon name="sparkle" />}
        {count ? s.answerMore(count) : s.askMore}
      </button>
    </Offer>
  );
}

export function ProfileSaved() {
  const s = useT();
  return (
    <p className="cap profile-saved m-enter" role="status">
      <Icon name="check-bold" size={18} /> {s.profileSaved}
    </p>
  );
}

export function ProfileOffer({ onFill, onDismiss }: { onFill: () => void; onDismiss: () => void }) {
  const s = useT();
  return (
    <Offer
      className="profile-offer"
      icon="user-circle"
      title={s.profileOfferTitle}
      text={s.profileOfferText(s.profileQs.length)}
    >
      <div className="row">
        <button className="btn" onClick={onFill}>
          {s.fillIn}
        </button>
        <button className="btn sec" onClick={onDismiss}>
          {s.notNow}
        </button>
      </div>
    </Offer>
  );
}

/** "Did it fit?": a simpler version, or a new guide. */
/** onSimpler is left out on a guide that is already the simpler version. */
export function FitPanel({ onSimpler, onNew }: { onSimpler?: () => void; onNew: () => void }) {
  const s = useT();
  return (
    <Offer className="fit" icon="arrow-clockwise" title={s.fitTitle} text={s.fitText}>
      <div className="row">
        {onSimpler && (
          <button className="btn sec" onClick={onSimpler}>
            {s.simpler}
          </button>
        )}
        <button className="btn sec has-ic" onClick={onNew}>
          <Icon name="pencil-simple" /> {s.newGuide}
        </button>
      </div>
    </Offer>
  );
}
