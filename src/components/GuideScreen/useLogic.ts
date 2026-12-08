'use client';
import { useCallback, useState } from 'react';
import { useStrings } from '@/lib/i18n';
import type { BlockOf } from '@/lib/schema';
import type { GuideScreenProps } from './types';
import { useFollowUps } from './useFollowUps';
import { useGuideStream } from './useGuideStream';
import { useProfileOffer } from './useProfileOffer';

/** The guide's stream, the offers at its end, the first-actions popup and the open tab. */
export function useLogic(props: GuideScreenProps) {
  const { request, answers, detailed, onDeeper, onProfile } = props;
  const strings = useStrings();

  const guide = useGuideStream(props);
  const done = guide.phase === 'done';
  const writing = guide.phase === 'loading' || guide.phase === 'streaming';

  const followUps = useFollowUps(request, answers, done && !detailed, (questions) =>
    onDeeper(questions, guide.snapshot()),
  );
  const profileOffer = useProfileOffer();

  // Emergency: the first actions cover the screen until "Got it".
  const [firstActionsOpen, setFirstActionsOpen] = useState(!!props.firstActions);
  const closeFirstActions = useCallback(() => setFirstActionsOpen(false), []);

  // Open tab of the guide: the title and subtitle show on the first one only.
  const [tab, setTab] = useState(0);

  const meta = guide.blocks.find((block): block is BlockOf<'meta'> => block.type === 'meta');
  const body = guide.blocks.filter((block) => block.type !== 'meta');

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
    profileOffer,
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
