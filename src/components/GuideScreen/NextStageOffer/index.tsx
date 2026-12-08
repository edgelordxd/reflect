'use client';
import { useStrings } from '@/lib/i18n';
import { Icon } from '../../Icon';
import { OfferPanel } from '../OfferPanel';
import type { NextStageOfferProps } from './types';

/** End of a stage guide: the next stage of the roadmap, one tap away. Not shown after the last stage. */
export function NextStageOffer({ step, onOpen }: NextStageOfferProps) {
  const strings = useStrings();
  const nextTitle = step.stages[step.n] ?? '';

  return (
    <OfferPanel
      className="next-stage"
      icon="path"
      title={strings.stageOf(step.n + 1, step.stages.length)}
      text={nextTitle}
    >
      <button className="btn has-ic" onClick={onOpen}>
        <Icon name="arrow-right-bold" /> {strings.nextStage}
      </button>
    </OfferPanel>
  );
}
