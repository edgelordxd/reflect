'use client';
import { hasProfile } from '@/lib/profile';
import { firstActions } from '@/lib/risk';
import { getStrings } from '@/lib/i18n';
import { findStageGuide } from '@/lib/roadmap';
import { loadGuides } from '@/lib/store';
import type { Questions } from '@/lib/schema';
import type { Answer, SavedGuide } from '@/types/guide';
import { newGuideStage, savedGuideStage, withoutChangeAnswer } from './stages';
import type { StageOf } from './types';
import { useFlow } from './useFlow';
import { useOffline } from './useOffline';
import { usePageEffects } from './usePageEffects';

/** Everything the screens' buttons do, as moves between stages of the flow (useFlow.ts). */
export function useLogic() {
  const flow = useFlow();
  const { stage, setStage, home } = flow;
  const network = useOffline();
  usePageEffects(stage.name);

  // Home
  const openLibrary = () => setStage({ name: 'library' });
  const openProfile = () => setStage(hasProfile() ? { name: 'profileView' } : { name: 'profile' });

  // "About you"
  const toProfileOverview = () => setStage({ name: 'profileView' });
  const editProfileAnswer = (edit: number) => setStage({ name: 'profile', edit });

  /** From a guide's offer: back to that guide, which says the profile was saved. From the menu: home. */
  const leaveProfile = (current: StageOf<'profile'>, profileSaved: boolean) =>
    current.from ? setStage(savedGuideStage(current.from, profileSaved)) : home();

  // Questions
  const questionsTints = (current: StageOf<'questions'>) => (current.deeper ? flow.tints.slice(5) : flow.tints);

  const leaveQuestions = (current: StageOf<'questions'>) =>
    current.deeper ? setStage(savedGuideStage(current.deeper.from)) : home();

  /** "Yes, right now" to the safety question: the emergency guide, with first actions over it. */
  const writeUrgentGuide = (current: StageOf<'questions'>, answers: Answer[]) =>
    setStage(newGuideStage(current.request, answers, { urgent: firstActions(current.data, getStrings()) }));

  /** The follow-up round writes the detailed guide from both rounds' answers. */
  const writeGuide = (current: StageOf<'questions'>, answers: Answer[]) => {
    const { request, deeper } = current;
    setStage(
      deeper
        ? newGuideStage(request, [...deeper.prior, ...answers], { detailed: true, expert: deeper.from.expert })
        : newGuideStage(request, answers, { expert: current.expert, roadmap: current.roadmap }),
    );
  };

  // Guide
  /** A saved guide keeps the mode it was written in. */
  const guideModes = (current: StageOf<'guide'>) => ({
    detailed: current.detailed ?? current.saved?.detailed ?? false,
    expert: current.expert ?? current.saved?.expert ?? false,
    simpler: current.simpler ?? current.saved?.simpler ?? false,
    roadmap: current.roadmap ?? current.saved?.roadmap ?? false,
    step: current.step ?? current.saved?.step,
  });

  /** Back from a stage guide goes to its roadmap (as saved now, with the stage ticked); from any other guide, home. */
  const leaveGuide = (current: StageOf<'guide'>) => {
    const parentId = guideModes(current).step?.parentId;
    const parent = loadGuides().find((guide) => guide.id === parentId) ?? current.parent;
    if (parent) setStage(savedGuideStage(parent));
    else home();
  };

  /** A stage of a roadmap: opened again if it was written before, else written now from the same answers. */
  const openStage = (current: StageOf<'guide'>, roadmapGuide: SavedGuide, index: number) => {
    const map = roadmapGuide.blocks.find((block) => block.type === 'roadmap');
    const item = map?.type === 'roadmap' ? map.items[index] : undefined;
    if (!map || map.type !== 'roadmap' || !item) return;

    const written = findStageGuide(loadGuides(), roadmapGuide.id, index + 1);
    if (written) return setStage(savedGuideStage(written, false, roadmapGuide));

    const step = {
      n: index + 1,
      title: item.title,
      goal: item.goal,
      stages: map.items.map((stage) => stage.title),
      parentId: roadmapGuide.id,
    };
    setStage(
      newGuideStage(current.request, withoutChangeAnswer(current.answers), {
        step,
        parent: roadmapGuide,
        expert: guideModes(current).expert,
      }),
    );
  };

  /** The button at the end of a stage guide: the next stage of the same roadmap (opened again if written before). */
  const openNextStage = (current: StageOf<'guide'>) => {
    const step = guideModes(current).step;
    const parent = loadGuides().find((guide) => guide.id === step?.parentId) ?? current.parent;
    if (step && parent) openStage(current, parent, step.n); // stage n + 1 is index n
  };

  /** "Step-by-step plan" on a guide, or "One short guide" on a roadmap: the same answers in the other shape. */
  const switchShape = (current: StageOf<'guide'>) => {
    const modes = guideModes(current);
    setStage(
      newGuideStage(current.request, withoutChangeAnswer(current.answers), {
        roadmap: !modes.roadmap,
        expert: modes.expert,
      }),
    );
  };

  const openProfileFromGuide = (from: SavedGuide) => setStage({ name: 'profile', from });

  const openFollowUps = (data: Questions, from: SavedGuide) =>
    setStage({
      name: 'questions',
      request: from.request,
      data,
      deeper: { prior: withoutChangeAnswer(from.answers), from },
    });

  const writeSimplerGuide = (current: StageOf<'guide'>) =>
    setStage(
      newGuideStage(current.request, withoutChangeAnswer(current.answers), {
        simpler: true,
        expert: guideModes(current).expert,
      }),
    );

  return {
    flow,
    network,
    openLibrary,
    openProfile,
    toProfileOverview,
    editProfileAnswer,
    leaveProfile,
    questionsTints,
    leaveQuestions,
    writeUrgentGuide,
    writeGuide,
    guideModes,
    openProfileFromGuide,
    openFollowUps,
    writeSimplerGuide,
    leaveGuide,
    openStage,
    openNextStage,
    switchShape,
  };
}
