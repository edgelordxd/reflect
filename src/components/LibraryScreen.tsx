'use client';
import { removeGuide } from '@/lib/store';
import { Icon } from './Icon';
import { useLang, useT } from '@/lib/i18n';
import type { SavedGuide } from '@/types/guide';

/** The archive of saved guides, opened from "Your guides" on the home screen. */
export function LibraryScreen({
  saved,
  onOpen,
  onChange,
  onBack,
}: {
  saved: SavedGuide[];
  onOpen: (g: SavedGuide) => void;
  onChange: () => void;
  onBack: () => void;
}) {
  const s = useT();
  const lang = useLang();
  return (
    <main className="wrap ask lib">
      <div className="topbar m-enter">
        <button className="navbtn" aria-label={s.back} onClick={onBack}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <h1 className="lib-title">{s.yourGuides}</h1>
      </div>
      {saved.length === 0 ? (
        <p className="cap lib-empty m-enter">{s.libEmpty}</p>
      ) : (
        <section className="m-enter" style={{ '--i': 1 } as React.CSSProperties}>
          <div className="glist">
            {saved.map((g) => {
              const meta = g.blocks.find((b) => b.type === 'meta');
              return (
                <div key={g.id} className="saved-row">
                  <button className="saved-open" onClick={() => onOpen(g)}>
                    <Icon name="book-open-text" size={22} />
                    <span className="txt">
                      <b>{meta?.type === 'meta' ? meta.title : g.request}</b>
                      <small>
                        {new Date(g.at).toLocaleDateString(lang === 'uk' ? 'uk' : 'en', {
                          day: 'numeric',
                          month: 'short',
                        })}{' '}
                        · {g.request}
                      </small>
                    </span>
                  </button>
                  <button
                    className="ibtn sm"
                    aria-label={s.deleteGuide}
                    onClick={() => {
                      removeGuide(g.id);
                      onChange();
                    }}
                  >
                    <Icon name="trash" size={20} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
