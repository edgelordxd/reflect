'use client';
import { Icon } from '../Icon';
import { SafetyPopup } from '../SafetyPopup';
import { DeeperOffer } from './DeeperOffer';
import { FitPanel } from './FitPanel';
import { GuideEnd } from './GuideEnd';
import { GuideError } from './GuideError';
import { GuideHeader } from './GuideHeader';
import { GuideIdContext } from './GuideIdContext';
import { GuideSections } from './GuideSections';
import { ProfileOffer } from './ProfileOffer';
import { ProfileSaved } from './ProfileSaved';
import { ReadProgress } from './ReadProgress';
import type { GuideScreenProps } from './types';
import { useLogic } from './useLogic';

/** One guide: streamed (useGuideStream) or opened from the library, read one tab at a time, with offers at the end. */
export function GuideScreen(props: GuideScreenProps) {
  const { request, detailed, simpler = false, onHome, profileSaved, onSimpler, firstActions } = props;
  const { strings, guide, done, writing, followUps, profileOffer, tab, setTab, meta, body, ...screen } =
    useLogic(props);

  const end = done ? (
    <>
      <GuideEnd />

      {!detailed && !followUps.failed && (
        <DeeperOffer count={followUps.ready?.questions.length} waiting={followUps.wanted} onOpen={followUps.open} />
      )}

      {profileSaved && <ProfileSaved />}
      {!profileSaved && profileOffer.show && (
        <ProfileOffer onFill={screen.fillProfile} onDismiss={profileOffer.dismiss} />
      )}

      <FitPanel onSimpler={simpler ? undefined : onSimpler} onNew={onHome} />
    </>
  ) : null;

  return (
    <GuideIdContext.Provider value={guide.guideId}>
      <main className="wrap guide" aria-busy={writing}>
        <ReadProgress />

        <div className="topbar">
          <button className="navbtn" aria-label={strings.newGuide} onClick={onHome}>
            <Icon name="arrow-left-bold" size={22} />
          </button>
          <p className="topbar-req" title={request}>
            {request}
          </p>
        </div>

        {/* Title and subtitle belong to the first tab only: later tabs start with their section. */}
        {tab === 0 && <GuideHeader meta={meta} writing={writing} request={request} />}

        {guide.phase === 'error' && (
          <GuideError message={guide.error} kept={guide.blocks.length > 0} onRetry={screen.retry} />
        )}

        <GuideSections body={body} writing={writing} waiting={writing && !!meta} end={end} onTab={setTab} />
      </main>

      {firstActions && screen.firstActionsOpen && (
        <SafetyPopup title={strings.staySafe} onClose={screen.closeFirstActions} call>
          <p>{firstActions}</p>
        </SafetyPopup>
      )}
    </GuideIdContext.Provider>
  );
}
