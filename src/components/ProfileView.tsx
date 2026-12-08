'use client';
import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import { useT } from '@/lib/i18n';
import { loadProfile } from '@/lib/profile';
import type { Profile } from '@/types/profile';

/* "About you" overview (design system: ProfileView): every answer on one screen, a tap on a line changes just that one. */
export function ProfileView({ onBack, onEdit }: { onBack: () => void; onEdit: (index: number) => void }) {
  const s = useT();
  const [profile, setProfile] = useState<Profile>({});
  useEffect(() => {
    setProfile(loadProfile()); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  }, []);

  return (
    <main className="wrap ask lib profile-view">
      <div className="topbar m-enter">
        <button className="navbtn" aria-label={s.back} onClick={onBack}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <h1 className="lib-title">{s.aboutYou}</h1>
      </div>
      <p className="cap rb pv-intro">{s.profileIntro}</p>
      <ul className="pv-list panel m-enter">
        {s.profileQs.map((q, k) => {
          const v = profile[q.key];
          return (
            <li key={q.key}>
              <button className="pv-row" onClick={() => onEdit(k)} aria-label={`${s.change}: ${q.label}`}>
                <span className="grow">
                  <small>{q.label}</small>
                  <span className={v ? '' : 'pv-none'}>{v ?? s.notAnswered}</span>
                </span>
                <Icon name="pencil-simple" size={20} />
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
