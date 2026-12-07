'use client';
import { useEffect, useRef, useState } from 'react';
import { LANGS, DICT, setLang, useLang, useT } from '@/lib/i18n';
import { setBgAnimated, useBgAnimated } from '@/lib/prefs';
import { Icon } from './Icon';
import { loadProfile } from '@/lib/profile';

/** Burger menu, top right of home (design system: Menu): saved guides, about you, animated background, language. */
export function Menu({
  guides,
  onLibrary,
  onProfile,
}: {
  guides: number;
  onLibrary: () => void;
  onProfile: () => void;
}) {
  const s = useT();
  const lang = useLang();
  const animated = useBgAnimated();
  const [open, setOpen] = useState(false);
  // How many "About you" answers are saved, read each time the menu opens.
  const [filled, setFilled] = useState(0);
  useEffect(() => {
    if (open) setFilled(Object.keys(loadProfile()).length); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  }, [open]);
  const box = useRef<HTMLDivElement>(null);

  // Closes on a tap outside and on Escape.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div ref={box} className="menu-wrap">
      <button
        className="navbtn menu-btn"
        aria-label={s.menu}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen(!open)}
      >
        <Icon name="list-bold" size={22} />
      </button>
      {open && (
        <div className="menu" id="menu">
          {guides > 0 && (
            <>
              <button
                className="menu-row"
                onClick={() => {
                  setOpen(false);
                  onLibrary();
                }}
              >
                <Icon name="books" size={22} />
                <span className="grow">{s.yourGuides}</span>
                <small>{guides}</small>
              </button>
              <div className="menu-sep" />
            </>
          )}
          <button
            className="menu-row"
            onClick={() => {
              setOpen(false);
              onProfile();
            }}
          >
            <Icon name="user-circle" size={22} />
            <span className="grow">{s.aboutYou}</span>
            <small className={filled ? '' : 'menu-hint'}>
              {filled ? s.profileCount(filled, s.profileQs.length) : s.profileEmpty}
            </small>
          </button>
          <div className="menu-sep" />
          <label className="menu-row">
            <Icon name="waves" size={22} />
            <span className="grow">{s.animatedBg}</span>
            <button
              className="switch"
              role="switch"
              aria-checked={animated}
              aria-label={s.animatedBg}
              onClick={() => setBgAnimated(!animated)}
            />
          </label>
          <div className="menu-sep" />
          <div className="menu-row" id="menu-lang">
            <Icon name="globe" size={22} />
            <span className="grow">{s.language}</span>
          </div>
          <div className="seg" role="tablist" aria-labelledby="menu-lang">
            {LANGS.map((l) => (
              <button key={l} className="tab" role="tab" aria-selected={l === lang} lang={l} onClick={() => setLang(l)}>
                {DICT[l].langName}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
