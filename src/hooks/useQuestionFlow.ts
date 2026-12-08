'use client';
import { useEffect, useRef, useState } from 'react';
import type { Answer, Questions } from '@/lib/schema';
import { isNow } from '@/lib/risk';
import { setTint, type Tint } from '@/lib/tint';

/** A short beat after a tap, so the picked option is seen before the next question slides in. */
const BEAT_MS = 220;

type Args = {
  data: Questions | null;
  /** More questions are still on their way: answering the last one shown waits for the next. */
  loading: boolean;
  tints: Tint[];
  onBack: () => void;
  onDone: (answers: Answer[]) => void;
  onUrgent: (answers: Answer[]) => void;
};

/** One question at a time: which one is open, the answers so far, the typed answer, and moving on. */
export function useQuestionFlow({ data, loading, tints, onBack, onDone, onUrgent }: Args) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [own, setOwn] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Each question floods the background with its own colour.
  useEffect(() => setTint(tints[i]), [tints, i]);

  const qs = data?.questions ?? [];
  const q = qs[i];
  // Shown as "1 of 4" from the model's plan before all of them have arrived.
  const total = loading ? Math.max(data?.count ?? 0, qs.length) : qs.length;

  // Answered past the last question and the model wrote fewer than planned: write the guide.
  const ended = useRef(false);
  const waitingPastEnd = !loading && !!data && qs.length > 0 && i >= qs.length;
  useEffect(() => {
    if (ended.current || !waitingPastEnd) return;
    ended.current = true;
    onDone(answers);
  }, [waitingPastEnd, onDone, answers]);

  function answer(text: string) {
    if (!q || !text.trim()) return;
    const next = [...answers.slice(0, i), { question: q.text, answer: text.trim() }];
    setAnswers(next);
    setPicked(text);
    // "Yes, right now" to the app's safety question: stop asking, write the emergency guide.
    if (isNow(q, text)) {
      timer.current = setTimeout(() => onUrgent(next), BEAT_MS);
      return;
    }
    timer.current = setTimeout(() => {
      setPicked(null);
      setOwn('');
      if (i + 1 >= qs.length && !loading) onDone(next);
      else setI(i + 1);
    }, BEAT_MS);
  }

  return {
    i,
    q,
    total,
    answers,
    own,
    setOwn,
    /** The option tapped a moment ago, or the one answered before (going back). */
    isPicked: (option: string) => picked === option || answers[i]?.answer === option,
    answer,
    back: () => (i > 0 ? setI(i - 1) : onBack()),
    skip: () => onDone(answers),
  };
}
