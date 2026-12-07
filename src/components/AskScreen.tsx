'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SavedGuide } from '@/lib/store';
import { APP_NAME } from '@/lib/brand';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { Intro } from './Intro';
import { Composer } from './Composer';

export function AskScreen({
  onAsk,
  busy = false,
  saved,
  onLibrary,
}: {
  onAsk: (r: string) => void;
  /** Questions are being prepared: the send button shows a spinner and the input waits. */
  busy?: boolean;
  saved: SavedGuide[];
  /** Opens the archive of saved guides; the button shows only after the first guide is saved. */
  onLibrary: () => void;
}) {
  const [text, setText] = useState('');
  const hdr = useRef<HTMLElement>(null);
  // html[data-intro] is set before paint by the layout script on the first visit.
  const [intro, setIntro] = useState(false);
  useEffect(() => {
    if (document.documentElement.dataset.intro === '1') setIntro(true); // eslint-disable-line react-hooks/set-state-in-effect -- reads a flag only the browser has
  }, []);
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
        {saved.length > 0 && (
          <button className="lib-btn" onClick={onLibrary}>
            <Icon name="book-open-text" size={20} />
            Your guides
          </button>
        )}
      </header>
      {intro && <Intro onDone={introDone} />}

      <section className="ask-hero m-enter" style={{ '--i': 1 } as React.CSSProperties}>
        <h2 id="ask-title" className="rb">
          What do you want to learn?
        </h2>
        <p className="cap rb">In your own words. Up to 3 quick questions, then a guide written for you.</p>
      </section>

      {/* Only the input and the button sit at the bottom, where the thumb reaches them. */}
      <Composer
        value={text}
        onChange={setText}
        onSubmit={go}
        labelledBy="ask-title"
        placeholder="e.g. change a flat tire"
        sendLabel="Continue"
        busy={busy}
      />
    </main>
  );
}
