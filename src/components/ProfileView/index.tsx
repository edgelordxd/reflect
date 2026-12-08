'use client';
import { Icon } from '../Icon';
import type { ProfileViewProps } from './types';
import { useLogic } from './useLogic';

/* "About you" overview (design system: ProfileView): every answer on one screen, a tap on a line changes just that one. */
export function ProfileView({ onBack, onEdit }: ProfileViewProps) {
  const { strings, profile } = useLogic();

  return (
    <main className="wrap ask lib profile-view">
      <div className="topbar m-enter">
        <button className="navbtn" aria-label={strings.back} onClick={onBack}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <h1 className="lib-title">{strings.aboutYou}</h1>
      </div>

      <p className="cap rb pv-intro">{strings.profileIntro}</p>

      <ul className="pv-list panel m-enter">
        {strings.profileQs.map((question, index) => {
          const answer = profile[question.key];
          return (
            <li key={question.key}>
              <button
                className="pv-row"
                onClick={() => onEdit(index)}
                aria-label={`${strings.change}: ${question.label}`}
              >
                <span className="grow">
                  <small>{question.label}</small>
                  <span className={answer ? '' : 'pv-none'}>{answer ?? strings.notAnswered}</span>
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
