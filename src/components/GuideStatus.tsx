'use client';
import { useEffect, useRef } from 'react';
import type { BlockOf } from '@/lib/schema';
import { Icon } from './Icon';
import { useT } from '@/lib/i18n';

/**
 * Title and subtitle of the guide. Until they arrive, the same calm wait as the home screen (design system:
 * WaitingGuide): a plain title, and status lines that dissolve into each other next to a breathing dot.
 */
export function GuideHeader({ meta, writing, request }: { meta?: BlockOf<'meta'>; writing: boolean; request: string }) {
  const s = useT();
  return (
    <header className="g-head m-enter">
      {meta ? (
        <>
          <h1 className="g-title rb m-fade">{meta.title}</h1>
          {meta.subtitle && <p className="sub rb m-fade">{meta.subtitle}</p>}
        </>
      ) : !writing ? (
        // A finished or saved guide whose title line never arrived: the request stands in, never the wait.
        <h1 className="g-title rb">{request}</h1>
      ) : (
        <>
          <h1 className="g-title rb">{s.guideWaitTitle}</h1>
          <WaitLine lines={s.guideWaitLines} />
        </>
      )}
    </header>
  );
}

/**
 * The guide is still being written: a breathing dot and status lines that dissolve into each other (pure CSS, no
 * timers, so nothing else re-renders). Screen readers hear one steady status instead of the changing lines.
 */
export function WaitLine({ lines }: { lines: readonly string[] }) {
  const s = useT();
  return (
    <p className="cap g-wait" role="status">
      <span className="breath" aria-hidden="true" />
      <span className="wait-lines rb" aria-hidden="true">
        {lines.map((line, i) => (
          <span key={line} style={{ '--i': i } as React.CSSProperties}>
            {line}
          </span>
        ))}
      </span>
      <span className="sr-only">{s.writingGuide}</span>
    </p>
  );
}

/** The guide stopped or never started: what happened, what was kept, and a retry. */
export function GuideError({ message, kept, onRetry }: { message: string; kept: boolean; onRetry: () => void }) {
  const s = useT();
  return (
    <div className="panel notice m-enter" role="alert">
      <Icon name="warning" size={22} />
      <div>
        <b>{message}</b>
        <p className="cap">{kept ? s.keptAbove : s.keptAnswers}</p>
      </div>
      <button className="btn" onClick={onRetry}>
        <Icon name="arrow-clockwise" /> {s.tryAgain}
      </button>
    </div>
  );
}

/** Thin reading progress line at the very top: on a phone it tells how much of a long guide is left. */
export function ReadProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - innerHeight;
        ref.current?.style.setProperty('--p', String(h > 0 ? Math.min(scrollY / h, 1) : 0));
      });
    };
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  return (
    <div className="readbar m-bar" ref={ref} aria-hidden="true">
      <i />
    </div>
  );
}
