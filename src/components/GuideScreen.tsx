'use client';
import { useCallback, useState } from 'react';
import type { BlockOf, Questions } from '@/lib/schema';
import { useGuideStream } from '@/hooks/useGuideStream';
import { useFollowUps } from '@/hooks/useFollowUps';
import { useProfileOffer } from '@/hooks/useProfileOffer';
import { GuideSections } from './GuideSections';
import { GuideIdContext } from './guide-context';
import { Icon } from './Icon';
import { SafetyPopup } from './SafetyPopup';
import { GuideError, GuideHeader, ReadProgress } from './GuideStatus';
import { DeeperOffer, FitPanel, GuideEnd, ProfileOffer, ProfileSaved } from './GuideOffers';
import { useT } from '@/lib/i18n';
import type { Answer, SavedGuide } from '@/types/guide';

/** The note sent when the person asks for a simpler version (read by the model, never shown). */

/** One guide: streamed (useGuideStream) or opened from the library, read one tab at a time, with offers at the end. */
export function GuideScreen({
  request,
  answers,
  saved,
  detailed,
  simpler = false,
  onHome,
  profileSaved,
  onProfile,
  onSimpler,
  onDeeper,
  onSaved,
  urgent = false,
  expert = false,
  firstActions,
}: {
  request: string;
  answers: Answer[];
  saved?: SavedGuide;
  /** This is already the detailed version (after the follow-up round): no further round is offered. */
  detailed: boolean;
  /** Already the short, plain version: "Simpler" is not offered again. */
  simpler?: boolean;
  onHome: () => void;
  /** Just back from "About you": say it was saved instead of offering it. */
  profileSaved: boolean;
  /** Opens "About you" with this guide to come back to. */
  onProfile: (from: SavedGuide) => void;
  /** Writes the short, plain version from the same answers (a mode of its own in the prompt). */
  onSimpler: () => void;
  /** Opens the follow-up round with its questions and this guide to come back to. */
  onDeeper: (data: Questions, from: SavedGuide) => void;
  /** The guide finished and was saved. */
  onSaved?: (g: SavedGuide) => void;
  /** An emergency (src/lib/risk.ts): a short emergency guide is written while firstActions cover the screen. */
  urgent?: boolean;
  /** Health, law, big money (src/lib/route.ts): a fixed note from the app opens the guide, not the model's words. */
  expert?: boolean;
  firstActions?: string;
}) {
  const s = useT();
  const guide = useGuideStream({
    request,
    answers,
    saved,
    detailed,
    simpler,
    urgent,
    expert,
    firstActions,
    onSaved,
  });
  const done = guide.phase === 'done';
  const followUps = useFollowUps(request, answers, done && !detailed, (q) => onDeeper(q, guide.snapshot()));
  const profileOffer = useProfileOffer();
  const [firstOpen, setFirstOpen] = useState(!!firstActions);
  const closeFirst = useCallback(() => setFirstOpen(false), []);
  // Open tab of the guide: the title and subtitle show on the first one only.
  const [tab, setTab] = useState(0);

  const meta = guide.blocks.find((b): b is BlockOf<'meta'> => b.type === 'meta');
  const body = guide.blocks.filter((b) => b.type !== 'meta');
  const writing = guide.phase === 'loading' || guide.phase === 'streaming';
  const retry = () => {
    setTab(0);
    guide.retry();
  };

  const end = done ? (
    <>
      <GuideEnd />
      {!detailed && !followUps.failed && (
        <DeeperOffer count={followUps.ready?.questions.length} waiting={followUps.wanted} onOpen={followUps.open} />
      )}
      {profileSaved && <ProfileSaved />}
      {!profileSaved && profileOffer.show && (
        <ProfileOffer onFill={() => onProfile(guide.snapshot())} onDismiss={profileOffer.dismiss} />
      )}
      <FitPanel onSimpler={simpler ? undefined : onSimpler} onNew={onHome} />
    </>
  ) : null;

  return (
    <GuideIdContext.Provider value={guide.gid}>
      <main className="wrap guide" aria-busy={writing}>
        <ReadProgress />
        <div className="topbar">
          <button className="navbtn" aria-label={s.newGuide} onClick={onHome}>
            <Icon name="arrow-left-bold" size={22} />
          </button>
          <p className="topbar-req" title={request}>
            {request}
          </p>
        </div>

        {/* Title and subtitle belong to the first tab only: later tabs start with their section. */}
        {tab === 0 && <GuideHeader meta={meta} writing={writing} request={request} />}
        {guide.phase === 'error' && <GuideError message={guide.error} kept={guide.blocks.length > 0} onRetry={retry} />}

        <GuideSections body={body} writing={writing} waiting={writing && !!meta} end={end} onTab={setTab} />
      </main>
      {firstActions && firstOpen && (
        <SafetyPopup title={s.staySafe} onClose={closeFirst} call>
          <p>{firstActions}</p>
        </SafetyPopup>
      )}
    </GuideIdContext.Provider>
  );
}
