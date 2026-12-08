'use client';
import type { Questions } from '@/lib/schema';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { Composer } from './Composer';
import { type Tint } from '@/lib/tint';
import { useQuestionFlow } from '@/hooks/useQuestionFlow';
import { useT } from '@/lib/i18n';
import type { Answer } from '@/types/guide';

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
  onUrgent,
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
  /** "Yes, right now" to the app's safety question: stop asking and write the emergency guide. */
  onUrgent: (answers: Answer[]) => void;
}) {
  const s = useT();
  const flow = useQuestionFlow({ request, deeper, data, loading, tints, onBack, onDone, onUrgent });
  const { i, q, total } = flow;

  return (
    <main className="wrap ask qs">
      {/* Same model as the home screen: a slim top row, the question in the main area, the input at the bottom. */}
      <div className="topbar m-enter">
        <button className="navbtn" aria-label={s.back} onClick={flow.back}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <p className="topbar-req" title={request}>
          {request}
        </p>
        {total > 0 && <span className="cap">{s.ofTotal(Math.min(i + 1, total), total)}</span>}
      </div>

      <section className="ask-hero q-main" aria-live="polite">
        {error ? (
          <div className="q-empty m-enter">
            <Logo size={64} />
            <p>{error}</p>
            <button className="btn" onClick={onRetry}>
              {s.tryAgain}
            </button>
          </div>
        ) : !q ? (
          <QuestionSkeleton label={s.thinking} />
        ) : (
          <>
            {/* Progress bar from the design system (.prog + .m-bar): the fill slides to the current question. */}
            <div
              className="prog m-bar q-prog"
              role="progressbar"
              aria-label={s.questions}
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
                    className={`opt m-enter${flow.isPicked(o) ? ' on' : ''}`}
                    style={{ '--i': k } as React.CSSProperties}
                    onClick={() => flow.answer(o)}
                  >
                    {o}
                    <Icon name="check-bold" size={18} />
                  </button>
                ))}
              </div>
              <button className="skip rb" onClick={flow.skip}>
                {deeper ? s.skipDeeper : i === 0 ? s.skipFirst : s.skipEnough}
              </button>
            </div>
          </>
        )}
      </section>

      {q && (
        <Composer
          value={flow.own}
          onChange={flow.setOwn}
          onSubmit={() => flow.answer(flow.own)}
          label={s.ownAnswer}
          placeholder={s.ownPlaceholder}
          sendLabel={s.sendAnswer}
          maxLength={200}
        />
      )}
    </main>
  );
}

/** While the first question is being written: the logo at work and the shape of a question with three options. */
function QuestionSkeleton({ label }: { label: string }) {
  return (
    <div className="q-load" aria-busy="true">
      <div className="q-think">
        <Logo size={48} busy />
        <span className="cap">{label}</span>
      </div>
      <div className="m-skel skel-q" />
      <div className="m-skel skel-why" />
      {[0, 1, 2].map((k) => (
        <div key={k} className="m-skel skel-opt" />
      ))}
    </div>
  );
}
