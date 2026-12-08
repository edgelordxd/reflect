'use client';
import { DICT, setLang } from '@/lib/i18n';
import { LANGS } from '@/lib/constants/i18n';
import { setBgAnimated } from '@/lib/prefs';
import { Icon } from '../../Icon';
import type { MenuProps } from './types';
import { useLogic } from './useLogic';

/** Burger menu, top right of home (design system: Menu): saved guides, about you, animated background, language. */
export function Menu(props: MenuProps) {
  const { guides } = props;
  const { strings, lang, animated, open, box, answeredCount, toggle, openLibrary, openProfile } = useLogic(props);

  return (
    <div ref={box} className="menu-wrap">
      <button
        className="navbtn menu-btn"
        aria-label={strings.menu}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="menu"
        onClick={toggle}
      >
        <Icon name="list-bold" size={22} />
      </button>

      {open && (
        <div className="menu" id="menu">
          {guides > 0 && (
            <>
              <button className="menu-row" onClick={openLibrary}>
                <Icon name="books" size={22} />
                <span className="grow">{strings.yourGuides}</span>
                <small>{guides}</small>
              </button>
              <div className="menu-sep" />
            </>
          )}

          <button className="menu-row" onClick={openProfile}>
            <Icon name="user-circle" size={22} />
            <span className="grow">{strings.aboutYou}</span>
            <small className={answeredCount ? '' : 'menu-hint'}>
              {answeredCount ? strings.profileCount(answeredCount, strings.profileQs.length) : strings.profileEmpty}
            </small>
          </button>
          <div className="menu-sep" />

          <label className="menu-row">
            <Icon name="waves" size={22} />
            <span className="grow">{strings.animatedBg}</span>
            <button
              className="switch"
              role="switch"
              aria-checked={animated}
              aria-label={strings.animatedBg}
              onClick={() => setBgAnimated(!animated)}
            />
          </label>
          <div className="menu-sep" />

          <div className="menu-row" id="menu-lang">
            <Icon name="globe" size={22} />
            <span className="grow">{strings.language}</span>
          </div>
          <div className="seg" role="tablist" aria-labelledby="menu-lang">
            {LANGS.map((language) => (
              <button
                key={language}
                className="tab"
                role="tab"
                aria-selected={language === lang}
                lang={language}
                onClick={() => setLang(language)}
              >
                {DICT[language].langName}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
