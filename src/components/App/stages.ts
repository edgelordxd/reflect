/* Stage values the app flow moves between (src/types/flow.ts). Plain functions: no React. */
import type { Answer, SavedGuide } from '@/types/guide';
import type { GuideStage, Stage } from '@/types/flow';

/** A saved guide, opened as it is. A stage guide can be given its roadmap to go back to. */
export const savedGuideStage = (guide: SavedGuide, profileSaved?: boolean, parent?: SavedGuide): GuideStage => ({
  name: 'guide',
  request: guide.request,
  answers: guide.answers,
  saved: guide,
  key: guide.at,
  profileSaved,
  parent,
});

/** A guide to write now. */
export const newGuideStage = (request: string, answers: Answer[], more: Partial<GuideStage> = {}): GuideStage => ({
  name: 'guide',
  request,
  answers,
  key: Date.now(),
  ...more,
});

/**
 * What a reload can come back to. Questions still loading lost their stream, so they stop waiting; a questions screen
 * with nothing on it yet (a retry in progress) goes back home. A guide being written starts writing again.
 */
export function forSession(stage: Stage): Stage {
  if (stage.name !== 'questions') return stage;
  if (!stage.data && !stage.error) return { name: 'ask' };
  return { ...stage, loading: false };
}

/**
 * Late questions update the questions screen only while the person is still on it: once they skipped, answered the
 * last one or went on to the guide, the rest of the stream must not pull them back.
 */
export const onlyWhileAsking =
  (update: Stage) =>
  (current: Stage): Stage =>
    current.name === 'questions' && !current.deeper ? update : current;

/** Older builds sent "Simpler" as an extra answer; saved guides may still carry it. */
export const withoutChangeAnswer = (answers: Answer[]) =>
  answers.filter((answer) => answer.question !== 'Change to the previous version');
