'use client';
import { useEffect, useRef, useState } from 'react';
import { useStrings } from '@/lib/i18n';
import { isNow } from '@/lib/risk';
import { setTint } from '@/lib/tint';
import { ANSWERS_KEY, loadSession, saveSession } from '@/lib/session';
import type { Answer } from '@/types/guide';
import type { KeptAnswers, QuestionsScreenProps } from './types';

/** A short beat after a tap, so the picked option is seen before the next question slides in. */
const BEAT_MS = 220;

/** One question at a time: which one is open, the answers so far, the typed answer, and moving on. */
export function useLogic({
  request,
  deeper = false,
  data,
  loading = false,
  tints,
  onBack,
  onDone,
  onUrgent,
}: QuestionsScreenProps) {
  const strings = useStrings();

  // Back after a reload: the same question, with the answers given so far. (This screen mounts only in the browser.)
  const [kept] = useState(() => {
    const saved = loadSession<KeptAnswers>(ANSWERS_KEY);
    const sameFlow = saved && saved.request === request && saved.deeper === deeper && Array.isArray(saved.answers);
    return sameFlow ? saved : null;
  });

  const [questionIndex, setQuestionIndex] = useState(kept?.i ?? 0);
  const [answers, setAnswers] = useState<Answer[]>(kept?.answers ?? []);

  useEffect(() => {
    saveSession(ANSWERS_KEY, { request, deeper, i: questionIndex, answers } satisfies KeptAnswers);
  }, [request, deeper, questionIndex, answers]);

  const [ownAnswer, setOwnAnswer] = useState('');
  const [pickedOption, setPickedOption] = useState<string | null>(null);

  const beatTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(beatTimer.current), []);

  // Each question floods the background with its own colour.
  useEffect(() => setTint(tints[questionIndex]), [tints, questionIndex]);

  const questions = data?.questions ?? [];
  const question = questions[questionIndex];

  // Shown as "1 of 4" from the model's plan before all of them have arrived.
  const total = loading ? Math.max(data?.count ?? 0, questions.length) : questions.length;

  // Answered past the last question and the model wrote fewer than planned: write the guide.
  const ended = useRef(false);
  const answeredPastEnd = !loading && !!data && questions.length > 0 && questionIndex >= questions.length;

  useEffect(() => {
    if (ended.current || !answeredPastEnd) return;
    ended.current = true;
    onDone(answers);
  }, [answeredPastEnd, onDone, answers]);

  function answer(text: string) {
    if (!question || !text.trim()) return;

    const nextAnswers = [...answers.slice(0, questionIndex), { question: question.text, answer: text.trim() }];
    setAnswers(nextAnswers);
    setPickedOption(text);

    // "Yes, right now" to the app's safety question: stop asking, write the emergency guide.
    if (isNow(question, text)) {
      beatTimer.current = setTimeout(() => onUrgent(nextAnswers), BEAT_MS);
      return;
    }

    beatTimer.current = setTimeout(() => {
      setPickedOption(null);
      setOwnAnswer('');

      const wasLast = questionIndex + 1 >= questions.length && !loading;
      if (wasLast) onDone(nextAnswers);
      else setQuestionIndex(questionIndex + 1);
    }, BEAT_MS);
  }

  const skipLabel = deeper ? strings.skipDeeper : questionIndex === 0 ? strings.skipFirst : strings.skipEnough;

  return {
    strings,
    questionIndex,
    question,
    total,
    ownAnswer,
    setOwnAnswer,
    skipLabel,

    /** The option tapped a moment ago, or the one answered before (going back). */
    isPicked: (option: string) => pickedOption === option || answers[questionIndex]?.answer === option,

    answer,
    answerOwn: () => answer(ownAnswer),
    back: () => (questionIndex > 0 ? setQuestionIndex(questionIndex - 1) : onBack()),
    skip: () => onDone(answers),
  };
}
