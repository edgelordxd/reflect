/* The app's screens and what each one needs (src/components/App/useFlow.ts). */
import type { Questions } from '@/lib/schema';
import type { Answer, RoadmapStep, SavedGuide } from './guide';

export type GuideStage = {
  name: 'guide';
  request: string;
  answers: Answer[];
  saved?: SavedGuide;
  detailed?: boolean;
  /** The short, plain version asked for with "Simpler" at the end of a guide. */
  simpler?: boolean;
  /** Changes for every new guide, so the guide screen starts fresh. */
  key: number;
  /** Back from filling in "About you": the guide says it was saved. */
  profileSaved?: boolean;
  /** An emergency: a short guide, with these first actions shown over it at once (src/lib/risk.ts). */
  urgent?: string;
  expert?: boolean;
  /** A big project: a roadmap of stages instead of one guide (src/lib/roadmap.ts). */
  roadmap?: boolean;
  /** One stage of a roadmap, with the roadmap guide to go back to. */
  step?: RoadmapStep;
  parent?: SavedGuide;
};

export type Stage =
  | { name: 'ask' }
  | { name: 'library' }
  /** Not understood ("asdf"), or refused (not about learning): suggestions and a way to write it again. */
  | { name: 'unclear'; request: string; suggestions: string[]; refused?: boolean }
  | {
      name: 'questions';
      request: string;
      data: Questions | null;
      /** More questions are still being written (the first ones already show). */
      loading?: boolean;
      error?: string;
      /** Follow-up round after a first guide: its answers, and the guide to go back to. */
      deeper?: { prior: Answer[]; from: SavedGuide };
      /** Health, law, big money: the guide gets the "does not replace a specialist" note (src/lib/route.ts). */
      expert?: boolean;
      /** A big project: the guide after these questions is a roadmap (src/lib/roadmap.ts). */
      roadmap?: boolean;
    }
  | GuideStage
  /** "About you": from the menu (back to home) or from the offer at the end of a guide (back to that guide). */
  | { name: 'profile'; from?: SavedGuide; edit?: number }
  /** The overview of "About you" answers, from the menu once something is filled in. */
  | { name: 'profileView' };
