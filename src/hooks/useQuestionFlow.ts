'use client';
import { useEffect, useRef, useState } from 'react';
import type { Questions } from '@/lib/schema';
import { isNow } from '@/lib/risk';
import { setTint, type Tint } from '@/lib/tint';
import { ANSWERS_KEY, loadSession, saveSession } from '@/lib/session';
import type { Answer } from '@/types/guide';

/** A short beat after a tap, so the picked option is seen before the next question slides in. */
const BEAT_MS = 220;

type Args = {
  request: string;
  /** The follow-up round: its answers are kept apart from the first round's. */
  deeper: boolean;
  data: Questions | null;
  /** More questions are still on their way: answering the last one shown waits for the next. */
  loading: boolean;
  tints: Tint[];
  onBack: () => void;
  onDone: (answers: Answer[]) => void;
  onUrgent: (answers: Answer[]) => void;
};

/** One question at a time: which one is open, the answers so far, the typed answer, and moving on. */
/** Answers in progress, kept for a reload (src/lib/session.ts). */
type Kept = { request: string; deeper: boolean; i: number; answers: Answer[] };

export function useQuestionFlow({ request, deeper, data, loading, tints, onBack, onDone, onUrgent }: Args) {
  // Back after a reload: the same question, with the answers given so far. (This screen mounts only in the browser.)
  const [kept] = useState(() => {
    const k = loadSession<Kept>(ANSWERS_KEY);
    return k && k.request === request && k.deeper === deeper && Array.isArray(k.answers) ? k : null;
  });
  const [i, setI] = useState(kept?.i ?? 0);
  const [answers, setAnswers] = useState<Answer[]>(kept?.answers ?? []);
  useEffect(() => {
    saveSession(ANSWERS_KEY, { request, deeper, i, answers } satisfies Kept);
  }, [request, deeper, i, answers]);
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
