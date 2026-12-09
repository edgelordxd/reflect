'use client';
import { APP_NAME } from '@/lib/constants/brand';
import { Composer } from '../Composer';
import { Logo } from '../Logo';
import { Intro } from './Intro';
import { Menu } from './Menu';
import { MotionOffer } from './MotionOffer';
import type { AskScreenProps } from './types';
import { useLogic } from './useLogic';

/** Home: what do you want to learn? */
export function AskScreen(props: AskScreenProps) {
  const { busy = false, saved, onLibrary, onProfile } = props;
  const {
    strings,
    text,
    setText,
    header,
    introPlaying,
    onIntroDone,
    showOffer,
    offerLeaving,
    closeOffer,
    placeholder,
    submit,
  } = useLogic(props);

  return (
    <main className="wrap ask">
      <header ref={header} className="hdr m-enter">
        <Logo size={36} />
        <h1>{APP_NAME}</h1>
        <Menu guides={saved.length} onLibrary={onLibrary} onProfile={onProfile} />
      </header>

      {introPlaying && <Intro onDone={onIntroDone} />}

      <section className="ask-hero m-enter" style={{ '--i': 1 } as React.CSSProperties}>
        <h2 id="ask-title" className="rb">
          {strings.askTitle}
        </h2>

        {busy ? (
          // While the questions are written: status lines dissolve into each other (design system: WaitingQuestions).
          <p className="cap rb wait-lines" aria-hidden="true">
            {strings.waitLines.map((line, index) => (
              <span key={line} style={{ '--i': index } as React.CSSProperties}>
                {line}
              </span>
            ))}
          </p>
        ) : (
          <p className="cap rb">{strings.askCaption}</p>
        )}
      </section>

      {/* Only the input and the button sit at the bottom, where the thumb reaches them. */}
      <Composer
        value={text}
        onChange={setText}
        onSubmit={submit}
        labelledBy="ask-title"
        placeholder={placeholder}
        sendLabel={strings.continue}
        busy={busy}
        above={showOffer && <MotionOffer leaving={offerLeaving} onClose={closeOffer} />}
      />
    </main>
  );
}
