import type { RoadmapStep } from '@/types/guide';

export type NextStageOfferProps = {
  /** The stage this guide is for; the offer names the one after it. */
  step: RoadmapStep;
  onOpen: () => void;
};
