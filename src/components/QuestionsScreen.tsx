'use client';
import { useEffect, useRef, useState } from 'react';
import type { Answer, Questions } from '@/lib/schema';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { setTint, type Tint } from '@/lib/tint';

/* One question per screen: a tap answers and moves on, typing is always possible, skipping is always possible. */
export function QuestionsScreen({
  request,
  tints,
  data,
  error,
  onRetry,
  onBack,
  onDone,
}: {
  request: string;
  /** This flow's colour order: question i floods the background with tints[i]. */
  tints: Tint[];
  data: Questions | null;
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

  function answer(text: string) {
    if (!q || !text.trim()) return;
    const next = [...answers.slice(0, i), { question: q.text, answer: text.trim() }];
    setAnswers(next);
    setPicked(text);
    // A short beat so the tap is seen, then the next question slides in.
    timer.current = setTimeout(() => {
      setPicked(null);
      setOwn('');
      if (i + 1 >= qs.length) onDone(next);
      else setI(i + 1);
    }, 220);
  }

  return (
    <main className="wrap qs">
      <div className="topbar">
        <button className="navbtn" aria-label="Back" onClick={() => (i > 0 ? setI(i - 1) : onBack())}>
          <Icon name="arrow-left" size={22} />
        </button>
        <p className="topbar-req" title={request}>
          {request}
        </p>
        {qs.length > 0 && (
          <span className="cap">
            {i + 1} of {qs.length}
          </span>
        )}
      </div>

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
        <div className="panel empty m-enter">
          <Logo size={64} />
          <p>{error}</p>
          <button className="btn" onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : !q ? (
        <div className="panel q-card" aria-busy="true">
          <div className="q-think">
            <Logo size={48} busy />
            <span className="cap">Thinking what matters for your situation…</span>
          </div>
          <div className="m-skel" style={{ height: 28, width: '80%' }} />
          <div className="m-skel" style={{ height: 16, width: '60%', marginTop: 10 }} />
          {[0, 1, 2].map((k) => (
            <div key={k} className="m-skel" style={{ height: 52, marginTop: 10, borderRadius: 999 }} />
          ))}
        </div>
      ) : (
        <section key={q.id + i} className="panel q-card m-swap" aria-live="polite">
          <div className="dots" aria-hidden="true">
            {qs.map((_, k) => (
              <i key={k} className={k < i ? 'done' : k === i ? 'cur' : ''} />
            ))}
          </div>
          <h2 className="q-text">{q.text}</h2>
          <p className="q-why">
            <Icon name="lightbulb" size={18} />
            {q.why}
          </p>
          <div className="opts">
            {q.options.map((o, k) => (
              <button
                key={o}
                className={`opt m-enter${picked === o || answers[i]?.answer === o ? ' on' : ''}`}
                style={{ '--i': k } as React.CSSProperties}
                onClick={() => answer(o)}
              >
                {o}
                <Icon name="check" size={18} />
              </button>
            ))}
          </div>
          <form
            className="own"
            onSubmit={(e) => {
              e.preventDefault();
              answer(own);
            }}
          >
            <input
              value={own}
              maxLength={200}
              onChange={(e) => setOwn(e.target.value)}
              placeholder="Or in your own words"
              aria-label="Your own answer"
            />
            <button className="ibtn" aria-label="Send answer" disabled={!own.trim()}>
              <Icon name="arrow-right" size={22} />
            </button>
          </form>
        </section>
      )}

      {q && (
        <button className="skip" onClick={() => onDone(answers)}>
          {i === 0 ? 'Skip questions, write a general guide' : 'Enough questions, write my guide'}
        </button>
      )}
    </main>
  );
}
