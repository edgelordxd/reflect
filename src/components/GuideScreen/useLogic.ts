'use client';
import { useCallback, useState } from 'react';
import { findStageGuide } from '@/lib/roadmap';
import { loadGuides } from '@/lib/store';
import { useStrings } from '@/lib/i18n';
import type { BlockOf } from '@/lib/schema';
import type { GuideScreenProps } from './types';
import { useFollowUps } from './useFollowUps';
import { useGuideStream } from './useGuideStream';
import { useProfileOffer } from './useProfileOffer';
import { useSources } from './useSources';

/** The guide's stream, the offers at its end, the first-actions popup and the open tab. */
export function useLogic(props: GuideScreenProps) {
  const { request, answers, detailed, roadmap = false, step, onDeeper, onProfile, onOpenStage } = props;
  const strings = useStrings();

  const guide = useGuideStream(props);
  const done = guide.phase === 'done';
  const writing = guide.phase === 'loading' || guide.phase === 'streaming';

  // A roadmap goes deeper through its stages, and a stage guide is detailed already: no follow-up round for either.
  const offersFollowUps = !detailed && !roadmap && !step;
  const followUps = useFollowUps(request, answers, done && offersFollowUps, (questions) =>
    onDeeper(questions, guide.snapshot()),
  );
  const profileOffer = useProfileOffer();
  const sources = useSources({
    request,
    answers,
    guideId: guide.guideId,
    blocks: guide.blocks,
    done,
    expert: !!props.expert,
    urgent: !!props.urgent,
    saved: props.saved,
    streamed: guide.sources,
  });

  // Emergency: the first actions cover the screen until "Got it".
  const [firstActionsOpen, setFirstActionsOpen] = useState(!!props.firstActions);
  const closeFirstActions = useCallback(() => setFirstActionsOpen(false), []);

  // Open tab of the guide: the title and subtitle show on the first one only.
  const [tab, setTab] = useState(0);

  const meta = guide.blocks.find((block): block is BlockOf<'meta'> => block.type === 'meta');
  const body = guide.blocks.filter((block) => block.type !== 'meta');

  // A finished roadmap opens its stages; stages with a saved guide show a tick and open again as they were.
  const roadmapActions = (() => {
    if (!done || !roadmap) return null;
    const map = guide.blocks.find((block): block is BlockOf<'roadmap'> => block.type === 'roadmap');
    const guides = loadGuides();
    const written = (map?.items ?? []).flatMap((_, index) =>
      findStageGuide(guides, guide.guideId, index + 1) ? [index] : [],
    );
    return { onOpen: (index: number) => onOpenStage(guide.snapshot(), index), written };
  })();

  const retry = () => {
    setTab(0);
    guide.retry();
  };

  return {
    strings,
    guide,
    done,
    writing,
    followUps,
    offersFollowUps,
    roadmapActions,
    profileOffer,
    sources,
    firstActionsOpen,
    closeFirstActions,
    tab,
    setTab,
    meta,
    body,
    retry,
    fillProfile: () => onProfile(guide.snapshot()),
  };
}
