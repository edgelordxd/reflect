import type { Questions } from '@/lib/schema';
import type { Answer, RoadmapStep, SavedGuide } from '@/types/guide';

export type GuideScreenProps = {
  request: string;
  answers: Answer[];
  saved?: SavedGuide;
  /** This is already the detailed version (after the follow-up round): no further round is offered. */
  detailed: boolean;
  /** Already the short, plain version: "Simpler" is not offered again. */
  simpler?: boolean;
  /** A big project's map of stages (src/lib/roadmap.ts): no follow-up round and no "Simpler", it is short already. */
  roadmap?: boolean;
  /** One stage of a roadmap: written for that stage, back goes to the roadmap. */
  step?: RoadmapStep;
  onHome: () => void;
  /** The back arrow: to the roadmap from a stage guide, else home. */
  onBack: () => void;
  /** Opens stage `index` (from 0) of this roadmap guide. */
  onOpenStage: (from: SavedGuide, index: number) => void;
  /** Stage guide: opens the next stage of its roadmap. */
  onNextStage: () => void;
  /** The same answers in the other shape: a roadmap from a guide, or one guide from a roadmap. */
  onSwitchShape: () => void;
  /** Just back from "About you": say it was saved instead of offering it. */
  profileSaved: boolean;
  /** Opens "About you" with this guide to come back to. */
  onProfile: (from: SavedGuide) => void;
  /** Writes the short, plain version from the same answers (a mode of its own in the prompt). */
  onSimpler: () => void;
  /** Opens the follow-up round with its questions and this guide to come back to. */
  onDeeper: (data: Questions, from: SavedGuide) => void;
  /** The guide finished and was saved. */
  onSaved?: (guide: SavedGuide) => void;
  /** An emergency (src/lib/risk.ts): a short emergency guide is written while firstActions cover the screen. */
  urgent?: boolean;
  /** Health, law, big money (src/lib/route.ts): a fixed note from the app opens the guide, not the model's words. */
  expert?: boolean;
  firstActions?: string;
};

export type GuidePhase = 'loading' | 'streaming' | 'done' | 'error';
