'use client';
import { useCallback, useState } from 'react';
import type { Answer, BlockOf, Questions } from '@/lib/schema';
import type { SavedGuide } from '@/lib/store';
import { useGuideStream } from '@/hooks/useGuideStream';
import { useFollowUps } from '@/hooks/useFollowUps';
import { useProfileOffer } from '@/hooks/useProfileOffer';
import { GuideSections, SkelCard } from './GuideSections';
import { GuideIdContext } from './guide-context';
import { Icon } from './Icon';
import { SafetyPopup } from './SafetyPopup';
import { GuideError, GuideHeader, ReadProgress, WritingPill } from './GuideStatus';
import { DeeperOffer, FitPanel, ProfileOffer, ProfileSaved } from './GuideOffers';
import { useT } from '@/lib/i18n';

/** The note sent when the person asks for a simpler version (read by the model, never shown). */
const SIMPLER = 'Make it simpler and shorter, fewer terms';

/** One guide: streamed (useGuideStream) or opened from the library, read one tab at a time, with offers at the end. */
export function GuideScreen({
  request,
  answers,
  saved,
  detailed,
  onHome,
  profileSaved,
  onProfile,
  onRefine,
  onDeeper,
  urgent = false,
  expert = false,
  firstActions,
}: {
  request: string;
  answers: Answer[];
  saved?: SavedGuide;
  /** This is already the detailed version (after the follow-up round): no further round is offered. */
  detailed: boolean;
  onHome: () => void;
  /** Just back from "About you": say it was saved instead of offering it. */
  profileSaved: boolean;
  /** Opens "About you" with this guide to come back to. */
  onProfile: (from: SavedGuide) => void;
  onRefine: (note: string) => void;
  /** Opens the follow-up round with its questions and this guide to come back to. */
  onDeeper: (data: Questions, from: SavedGuide) => void;
  /** An emergency (src/lib/risk.ts): a short emergency guide is written while firstActions cover the screen. */
  urgent?: boolean;
  /** Health, law, big money (src/lib/route.ts): a fixed note from the app opens the guide, not the model's words. */
  expert?: boolean;
  firstActions?: string;
}) {
  const s = useT();
  const guide = useGuideStream({ request, answers, saved, detailed, urgent, expert, firstActions });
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
      {!detailed && !followUps.failed && (
        <DeeperOffer count={followUps.ready?.questions.length} waiting={followUps.wanted} onOpen={followUps.open} />
      )}
      {profileSaved && <ProfileSaved />}
      {!profileSaved && profileOffer.show && (
        <ProfileOffer onFill={() => onProfile(guide.snapshot())} onDismiss={profileOffer.dismiss} />
      )}
      <FitPanel onSimpler={() => onRefine(SIMPLER)} onNew={onHome} />
    </>
  ) : null;

  return (
    <GuideIdContext.Provider value={guide.gid}>
      <main className="wrap guide">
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
        {tab === 0 && <GuideHeader meta={meta} />}
        {writing && <WritingPill loading={guide.phase === 'loading'} hasMeta={!!meta} />}
        {guide.phase === 'loading' && (
          <>
            <SkelCard />
            <SkelCard />
          </>
        )}
        {guide.phase === 'error' && <GuideError message={guide.error} kept={guide.blocks.length > 0} onRetry={retry} />}

        <GuideSections body={body} writing={writing} end={end} onTab={setTab} />
      </main>
      {firstActions && firstOpen && (
        <SafetyPopup title={s.staySafe} onClose={closeFirst} call>
          <p>{firstActions}</p>
        </SafetyPopup>
      )}
    </GuideIdContext.Provider>
  );
}
