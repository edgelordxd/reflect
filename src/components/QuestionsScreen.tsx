'use client';
import { useEffect, useRef, useState } from 'react';
import type { Answer, Questions } from '@/lib/schema';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { Composer } from './Composer';
import { setTint, type Tint } from '@/lib/tint';

/* One question per screen: a tap answers and moves on, typing is always possible, skipping is always possible. */
export function QuestionsScreen({
  request,
  tints,
  deeper = false,
  data,
  loading = false,
  error,
  onRetry,
  onBack,
  onDone,
}: {
  request: string;
  /** This flow's colour order: question i floods the background with tints[i]. */
  tints: Tint[];
  /** The follow-up round after a first guide. */
  deeper?: boolean;
  data: Questions | null;
  /** More questions are still on their way: answering the last one shown waits for the next. */
  loading?: boolean;
  error?: string;
  onRetry: () => void;
  onBack: () => void;
  onDone: (answers: Answer[]) => void;
}) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [own, setOwn] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setTint(tints[i]), [tints, i]);

  const qs = data?.questions ?? [];
  const q = qs[i];
  // Shown as "1 of 4" from the model's plan before all of them have arrived.
  const total = loading ? Math.max(data?.count ?? 0, qs.length) : qs.length;
  // Answered past the last question and the model wrote fewer than planned: write the guide.
  const ended = useRef(false);
  useEffect(() => {
    if (ended.current || loading || !data || !qs.length || i < qs.length) return;
    ended.current = true;
    onDone(answers);
  });

  function answer(text: string) {
    if (!q || !text.trim()) return;
    const next = [...answers.slice(0, i), { question: q.text, answer: text.trim() }];
    setAnswers(next);
    setPicked(text);
    // A short beat so the tap is seen, then the next question slides in.
    timer.current = setTimeout(() => {
      setPicked(null);
      setOwn('');
      if (i + 1 >= qs.length && !loading) onDone(next);
      else setI(i + 1);
    }, 220);
  }

  return (
    <main className="wrap ask qs">
      {/* Same model as the home screen: a slim top row, the question in the main area, the input at the bottom. */}
      <div className="topbar m-enter">
        <button className="navbtn" aria-label="Back" onClick={() => (i > 0 ? setI(i - 1) : onBack())}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <p className="topbar-req" title={request}>
          {request}
        </p>
        {total > 0 && (
          <span className="cap">
            {Math.min(i + 1, total)} of {total}
          </span>
        )}
      </div>

      <section className="ask-hero q-main" aria-live="polite">
        {data?.safety && (
          <aside className="callout safety m-enter" role="alert">
            <Icon name="shield-warning" size={22} />
            <div className="prose">
              <b className="callout-title">First, stay safe</b>
              <p>{data.safety}</p>
            </div>
          </aside>
        )}

        {error ? (
          <div className="q-empty m-enter">
            <Logo size={64} />
            <p>{error}</p>
            <button className="btn" onClick={onRetry}>
              Try again
            </button>
          </div>
        ) : !q ? (
          <div className="q-load" aria-busy="true">
            <div className="q-think">
              <Logo size={48} busy />
              <span className="cap">Thinking what matters for your situation…</span>
            </div>
            <div className="m-skel" style={{ height: 34, width: '85%' }} />
            <div className="m-skel" style={{ height: 16, width: '60%' }} />
            {[0, 1, 2].map((k) => (
              <div key={k} className="m-skel" style={{ height: 52, borderRadius: 999 }} />
            ))}
          </div>
        ) : (
          <>
            {/* Progress bar from the design system (.prog + .m-bar): the fill slides to the current question. */}
            <div
              className="prog m-bar q-prog"
              role="progressbar"
              aria-label="Questions"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={i + 1}
              style={{ '--p': (i + 1) / total } as React.CSSProperties}
            >
              <i />
            </div>
            <div key={q.id + i} className="q-body m-swap">
              <h2 id="q-title" className="rb">
                {q.text}
              </h2>
              <p className="cap rb">{q.why}</p>
              <div className="opts">
                {q.options.map((o, k) => (
                  <button
                    key={o}
                    className={`opt m-enter${picked === o || answers[i]?.answer === o ? ' on' : ''}`}
                    style={{ '--i': k } as React.CSSProperties}
                    onClick={() => answer(o)}
                  >
                    {o}
                    <Icon name="check-bold" size={18} />
                  </button>
                ))}
              </div>
              <button className="skip rb" onClick={() => onDone(answers)}>
                {deeper
                  ? 'Skip, write the detailed guide now'
                  : i === 0
                    ? 'Skip questions, write a general guide'
                    : 'Enough questions, write my guide'}
              </button>
            </div>
          </>
        )}
      </section>

      {q && (
        <Composer
          value={own}
          onChange={setOwn}
          onSubmit={() => answer(own)}
          label="Your own answer"
          placeholder="Or in your own words"
          sendLabel="Send answer"
          maxLength={200}
        />
      )}
    </main>
  );
}
