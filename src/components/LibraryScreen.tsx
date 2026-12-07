'use client';
import { removeGuide, type SavedGuide } from '@/lib/store';
import { Icon } from './Icon';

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
  return (
    <main className="wrap ask lib">
      <div className="topbar m-enter">
        <button className="navbtn" aria-label="Back" onClick={onBack}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <h1 className="lib-title">Your guides</h1>
      </div>
      {saved.length === 0 ? (
        <p className="cap lib-empty m-enter">No guides yet. The ones you get are kept here, on this device.</p>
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
                        {new Date(g.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · {g.request}
                      </small>
                    </span>
                  </button>
                  <button
                    className="ibtn sm"
                    aria-label="Delete guide"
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
