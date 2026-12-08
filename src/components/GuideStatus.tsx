'use client';
import { useEffect, useRef, useState } from 'react';
import type { BlockOf } from '@/lib/schema';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { useT } from '@/lib/i18n';

/** Title and subtitle of the guide, or their skeleton until the meta block arrives. */
export function GuideHeader({ meta }: { meta?: BlockOf<'meta'> }) {
  return (
    <header className="g-head m-enter">
      {meta ? (
        <>
          <h1 className="g-title rb">{meta.title}</h1>
          <p className="sub rb">{meta.subtitle}</p>
        </>
      ) : (
        <>
          <i className="skel-line skel-title" />
          <i className="skel-line skel-sub" />
        </>
      )}
    </header>
  );
}

/**
 * A slim status pill while writing: what is happening, without pushing the text down. Its status lines tick on their
 * own timer, so only the pill re-renders, not the whole guide.
 */
export function WritingPill({ loading, hasMeta }: { loading: boolean; hasMeta: boolean }) {
  const s = useT();
  const [status, setStatus] = useState(0);
  useEffect(() => {
    if (!loading) return;
    // four status lines (s.status), then it holds on the last
    const id = setInterval(() => setStatus((n) => Math.min(n + 1, s.status.length - 1)), 1800);
    return () => clearInterval(id);
  }, [loading, s.status.length]);
  return (
    <div className="writing-pill m-fade" role="status">
      <Logo size={22} busy />
      <span key={hasMeta ? 'meta' : status} className="m-fade">
        {hasMeta ? s.writingGuide : `${s.status[status]}…`}
      </span>
    </div>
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
