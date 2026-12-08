'use client';
import { Icon } from '../Icon';
import type { LibraryScreenProps } from './types';
import { useLogic } from './useLogic';

/** The archive of saved guides, opened from "Your guides" on the home screen. */
export function LibraryScreen(props: LibraryScreenProps) {
  const { saved, onOpen, onBack } = props;
  const { strings, titleOf, dateOf, subtitleOf, deleteGuide } = useLogic(props);

  return (
    <main className="wrap ask lib">
      <div className="topbar m-enter">
        <button className="navbtn" aria-label={strings.back} onClick={onBack}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <h1 className="lib-title">{strings.yourGuides}</h1>
      </div>

      {saved.length === 0 ? (
        <p className="cap lib-empty m-enter">{strings.libEmpty}</p>
      ) : (
        <section className="m-enter" style={{ '--i': 1 } as React.CSSProperties}>
          <div className="glist">
            {saved.map((guide) => (
              <div key={guide.id} className="saved-row">
                <button className="saved-open" onClick={() => onOpen(guide)}>
                  <Icon name="book-open-text" size={22} />
                  <span className="txt">
                    <b>{titleOf(guide)}</b>
                    <small>
                      {dateOf(guide)} · {subtitleOf(guide)}
                    </small>
                  </span>
                </button>

                <button className="ibtn sm" aria-label={strings.deleteGuide} onClick={() => deleteGuide(guide)}>
                  <Icon name="trash" size={20} />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
