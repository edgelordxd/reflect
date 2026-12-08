'use client';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { useT } from '@/lib/i18n';

/* The panels at the end of a finished guide, in this order: a more detailed version, "About you", and "Does it fit?". */

/** The follow-up round. The count shows once the model has chosen it (1-3). */
export function DeeperOffer({ count, waiting, onOpen }: { count?: number; waiting: boolean; onOpen: () => void }) {
  const s = useT();
  return (
    <section className="panel deeper m-enter" aria-live="polite">
      <div>
        <b>{s.deeperTitle}</b>
        <p className="cap">{count ? s.deeperText(count) : s.deeperTextLoading}</p>
      </div>
      <button className="btn has-ic" aria-busy={waiting} disabled={waiting} onClick={onOpen}>
        {waiting ? <span className="spin" aria-hidden="true" /> : <Icon name="sparkle" />}
        {count ? s.answerMore(count) : s.askMore}
      </button>
    </section>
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
    <section className="panel profile-offer m-enter">
      <div className="fit-head">
        <Icon name="user-circle" size={32} />
        <div>
          <b>{s.profileOfferTitle}</b>
          <p className="cap">{s.profileOfferText(s.profileQs.length)}</p>
        </div>
      </div>
      <div className="row">
        <button className="btn" onClick={onFill}>
          {s.fillIn}
        </button>
        <button className="btn sec" onClick={onDismiss}>
          {s.notNow}
        </button>
      </div>
    </section>
  );
}

/** "Does it fit?": a simpler version, or a new guide. */
export function FitPanel({ onSimpler, onNew }: { onSimpler: () => void; onNew: () => void }) {
  const s = useT();
  return (
    <section className="panel fit m-enter">
      <div className="fit-head">
        <Logo size={48} />
        <div>
          <b>{s.fitTitle}</b>
          <p className="cap">{s.fitText}</p>
        </div>
      </div>
      <div className="row">
        <button className="btn sec" onClick={onSimpler}>
          {s.simpler}
        </button>
        <button className="btn sec has-ic" onClick={onNew}>
          <Icon name="pencil-simple" /> {s.newGuide}
        </button>
      </div>
      <p className="cap disclaimer">{s.disclaimer}</p>
    </section>
  );
}
