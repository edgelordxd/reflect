'use client';
import { Icon } from '@/components/Icon';
import { LABELS } from './constants';
import { Slide } from './Slide';
import { useLogic } from './useLogic';

/** The presentation for the COPYMIND call at /deck: one slide per screen, keys, swipes and #n in the address. */
export function DeckScreen() {
  const { index, slide, total, next, previous, onTouchStart, onTouchEnd } = useLogic();
  if (!slide) return null;

  return (
    <main
      className="deck"
      aria-label={LABELS.deck}
      aria-roledescription="carousel"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="dk-progress" style={{ '--p': (index + 1) / total } as React.CSSProperties} aria-hidden="true" />

      {/* key: a new slide mounts again, so its enter motion plays each time. */}
      <div key={index} className="dk-stage" aria-roledescription="slide" aria-live="polite">
        <Slide slide={slide} />
      </div>

      <nav className="dk-nav">
        <button className="btn sec ibtn" onClick={previous} disabled={index === 0} aria-label={LABELS.previous}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <span className="dk-count">
          {index + 1} / {total}
        </span>
        <button className="btn sec ibtn" onClick={next} disabled={index === total - 1} aria-label={LABELS.next}>
          <Icon name="arrow-right-bold" size={22} />
        </button>
      </nav>
    </main>
  );
}
