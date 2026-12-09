'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { setTint, shuffleTints } from '@/lib/tint';
import { useLang, useStrings } from '@/lib/i18n';
import { browserDevice } from '@/lib/device';
import { loadProfile, localProfileQuestions, saveProfile } from '@/lib/profile';
import type { Profile } from '@/types/profile';
import type { ProfileScreenProps } from './types';
import { BEAT_MS } from './constants';

/** One "About you" question at a time: the answers so far, the typed answer, moving on and saving at the end. */
export function useLogic({ start = 0, single = false, onBack, onDone }: ProfileScreenProps) {
  const strings = useStrings();
  const lang = useLang();
  const questions = useMemo(() => localProfileQuestions(strings, lang, browserDevice().timeZone), [strings, lang]);

  const [questionIndex, setQuestionIndex] = useState(start);
  const [profile, setProfile] = useState<Profile>({});
  const [ownAnswer, setOwnAnswer] = useState('');
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [tints] = useState(shuffleTints);

  const beatTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(beatTimer.current), []);

  // Each question floods the background with its own colour.
  useEffect(() => setTint(tints[questionIndex % tints.length]), [tints, questionIndex]);

  // Editing from the menu: start from what is saved.
  useEffect(() => {
    setProfile(loadProfile()); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  }, []);

  const question = questions[questionIndex];
  const currentAnswer = question ? profile[question.key] : undefined;

  // A typed answer comes back into the input; a picked option shows as picked.
  useEffect(() => {
    const wasTyped = currentAnswer && question && !question.options.includes(currentAnswer);
    setOwnAnswer(wasTyped ? currentAnswer : ''); // eslint-disable-line react-hooks/set-state-in-effect -- refill per question
  }, [questionIndex]); // eslint-disable-line react-hooks/exhaustive-deps -- only when the question changes

  function moveOn(nextProfile: Profile) {
    if (single || questionIndex + 1 >= questions.length) {
      saveProfile(nextProfile);
      onDone();
    } else {
      setQuestionIndex(questionIndex + 1);
    }
  }

  function answer(text: string) {
    if (!question || !text.trim()) return;

    const nextProfile = { ...profile, [question.key]: text.trim() };
    setProfile(nextProfile);
    setPickedOption(text);

    beatTimer.current = setTimeout(() => {
      setPickedOption(null);
      moveOn(nextProfile);
    }, BEAT_MS);
  }

  function removeAnswer() {
    if (!question) return;
    const rest = { ...profile };
    delete rest[question.key];
    saveProfile(rest);
    onDone();
  }

  return {
    strings,
    questions,
    questionIndex,
    question,
    currentAnswer,
    ownAnswer,
    setOwnAnswer,

    /** The option tapped a moment ago, or the saved one while nothing is tapped. */
    isPicked: (option: string) => pickedOption === option || (!pickedOption && currentAnswer === option),

    answer,
    answerOwn: () => answer(ownAnswer),
    removeAnswer,
    skip: () => moveOn(profile),
    back: () => (questionIndex > start && !single ? setQuestionIndex(questionIndex - 1) : onBack()),
  };
}
