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
import { GuideSources } from './GuideSources';
import { NextStageOffer } from './NextStageOffer';
import { ProfileOffer } from './ProfileOffer';
import { ProfileSaved } from './ProfileSaved';
import { ReadProgress } from './ReadProgress';
import { RoadmapContext } from './RoadmapContext';
import type { GuideScreenProps } from './types';
import { useLogic } from './useLogic';

/** One guide: streamed (useGuideStream) or opened from the library, read one tab at a time, with offers at the end. */
export function GuideScreen(props: GuideScreenProps) {
  const { request, simpler = false, roadmap = false, step, urgent, onHome, onBack, profileSaved, onSimpler } = props;
  const { firstActions, onSwitchShape, onNextStage } = props;
  const { strings, guide, done, writing, followUps, profileOffer, tab, setTab, meta, body, ...screen } =
    useLogic(props);

  // The second button of "Did it fit?": back to the plan from a stage, else the other shape (never in an emergency).
  const alternative = step
    ? { label: strings.backToPlan, onClick: onBack }
    : urgent
      ? undefined
      : { label: roadmap ? strings.oneGuide : strings.makePlan, onClick: onSwitchShape };

  const end = done ? (
    <>
      <GuideSources sources={screen.sources} />
      <GuideEnd />

      {step && step.n < step.stages.length && <NextStageOffer step={step} onOpen={onNextStage} />}

      {screen.offersFollowUps && !followUps.failed && (
        <DeeperOffer count={followUps.ready?.questions.length} waiting={followUps.wanted} onOpen={followUps.open} />
      )}

      {profileSaved && <ProfileSaved />}
      {!profileSaved && profileOffer.show && (
        <ProfileOffer onFill={screen.fillProfile} onDismiss={profileOffer.dismiss} />
      )}

      <FitPanel
        onSimpler={simpler || roadmap || step ? undefined : onSimpler}
        alternative={alternative}
        onNew={onHome}
      />
    </>
  ) : null;

  return (
    <GuideIdContext.Provider value={guide.guideId}>
      <RoadmapContext.Provider value={screen.roadmapActions}>
        <main className="wrap guide" aria-busy={writing}>
          <ReadProgress />

          <div className="topbar">
            <button className="navbtn" aria-label={step ? strings.backToPlan : strings.newGuide} onClick={onBack}>
              <Icon name="arrow-left-bold" size={22} />
            </button>
            <p className="topbar-req" title={request}>
              {step ? `${strings.stageOf(step.n, step.stages.length)} · ${step.title}` : request}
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
      </RoadmapContext.Provider>
    </GuideIdContext.Provider>
  );
}
