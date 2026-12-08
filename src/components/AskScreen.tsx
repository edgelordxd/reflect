'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SavedGuide } from '@/lib/store';
import { APP_NAME } from '@/lib/brand';
import { Icon } from './Icon';
import { Menu } from './Menu';
import { useT } from '@/lib/i18n';
import { dismissOffer, offerSeen, setBgAnimated, useBgAnimated } from '@/lib/prefs';
import { Logo } from './Logo';
import { Intro } from './Intro';
import { Composer } from './Composer';

export function AskScreen({
  onAsk,
  busy = false,
  saved,
  onLibrary,
  onProfile,
}: {
  onAsk: (r: string) => void;
  /** Questions are being prepared: the send button shows a spinner and the input waits. */
  busy?: boolean;
  saved: SavedGuide[];
  /** Opens the archive of saved guides; its menu row shows only after the first guide is saved. */
  onLibrary: () => void;
  onProfile: () => void;
}) {
  const s = useT();
  const [text, setText] = useState('');
  // First visit: offer a still background above the input, once (design system: MotionOffer).
  const [offer, setOffer] = useState(false);
  useEffect(() => {
    if (!offerSeen()) setOffer(true); // eslint-disable-line react-hooks/set-state-in-effect -- reads localStorage, browser only
  }, []);
  useBgAnimated(); // a choice in the menu re-renders here, and the offer below steps aside
  const closeOffer = (still: boolean) => {
    if (still) setBgAnimated(false);
    else dismissOffer();
    setOffer(false);
  };
  const hdr = useRef<HTMLElement>(null);
  // html[data-intro] is set before paint by the layout script on the first visit.
  const [intro, setIntro] = useState(false);
  useEffect(() => {
    if (document.documentElement.dataset.intro === '1') setIntro(true); // eslint-disable-line react-hooks/set-state-in-effect -- reads a flag only the browser has
  }, []);
  // The offer leaves by itself after 5 s, as if kept: the ring in its corner shows the time left.
  const showOffer = offer && !intro;
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (!showOffer) return;
    const t = setTimeout(() => {
      setLeaving(true); // sinks away (m-leave, dur-quick), then unmounts
    }, 5000);
    return () => clearTimeout(t);
  }, [showOffer]);
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => {
      dismissOffer();
      setOffer(false);
    }, 200);
    return () => clearTimeout(t);
  }, [leaving]);
  const introDone = useCallback(() => {
    hdr.current?.classList.add('dissolve-in'); // the header appears with the same dissolve the intro ended with
    delete document.documentElement.dataset.intro;
    setIntro(false);
    try {
      localStorage.setItem('intro:v1', '1');
    } catch (err) {
      console.error('[intro] could not save the seen flag', err);
    }
  }, []);
  const go = () => !busy && text.trim() && onAsk(text.trim());

  return (
    <main className="wrap ask">
      <header ref={hdr} className="hdr m-enter">
        <Logo size={36} />
        <h1>{APP_NAME}</h1>
        <Menu guides={saved.length} onLibrary={onLibrary} onProfile={onProfile} />
      </header>
      {intro && <Intro onDone={introDone} />}

      <section className="ask-hero m-enter" style={{ '--i': 1 } as React.CSSProperties}>
        <h2 id="ask-title" className="rb">
          {s.askTitle}
        </h2>
        {busy ? (
          // While the questions are written: status lines dissolve into each other (design system: WaitingQuestions).
          <p className="cap rb wait-lines" aria-hidden="true">
            {s.waitLines.map((line, i) => (
              <span key={line} style={{ '--i': i } as React.CSSProperties}>
                {line}
              </span>
            ))}
          </p>
        ) : (
          <p className="cap rb">{s.askCaption}</p>
        )}
      </section>

      {/* Only the input and the button sit at the bottom, where the thumb reaches them. */}
      <Composer
        value={text}
        onChange={setText}
        onSubmit={go}
        labelledBy="ask-title"
        placeholder={s.askPlaceholder}
        sendLabel={s.continue}
        busy={busy}
        above={
          showOffer &&
          !offerSeen() && (
            <div className={`bg-offer ${leaving ? 'm-leave' : 'm-enter'}`} role="region" aria-label={s.animatedBg}>
              <Icon name="waves" size={20} />
              <span className="grow">{s.stillBgOffer}</span>
              <button className="btn sec" onClick={() => closeOffer(true)}>
                {s.turnOff}
              </button>
              {/* 5 s countdown ring instead of a cross (user 2026-12-07); a tap on it also keeps the motion. */}
              <button className="close timer" aria-label={s.keepMoving} onClick={() => closeOffer(false)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="track" cx="12" cy="12" r="10" />
                  <circle className="run" cx="12" cy="12" r="10" pathLength="1" />
                </svg>
              </button>
            </div>
          )
        }
      />
    </main>
  );
}
