'use client';
import { hasProfile } from '@/lib/profile';
import { firstActions } from '@/lib/risk';
import { getStrings } from '@/lib/i18n';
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
        : newGuideStage(request, answers, { expert: current.expert }),
    );
  };

  // Guide
  /** A saved guide keeps the mode it was written in. */
  const guideModes = (current: StageOf<'guide'>) => ({
    detailed: current.detailed ?? current.saved?.detailed ?? false,
    expert: current.expert ?? current.saved?.expert ?? false,
    simpler: current.simpler ?? current.saved?.simpler ?? false,
  });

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
  };
}
