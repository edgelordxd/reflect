'use client';
import { MAX_ANSWER } from '@/lib/constants';
import { Composer } from '../Composer';
import { Icon } from '../Icon';
import { Logo } from '../Logo';
import { QuestionSkeleton } from './QuestionSkeleton';
import type { QuestionsScreenProps } from './types';
import { useLogic } from './useLogic';

/* One question per screen: a tap answers and moves on, typing is always possible, skipping is always possible. */
export function QuestionsScreen(props: QuestionsScreenProps) {
  const { request, error, onRetry } = props;
  const { strings, questionIndex, question, total, ...flow } = useLogic(props);

  return (
    <main className="wrap ask qs">
      {/* Same model as the home screen: a slim top row, the question in the main area, the input at the bottom. */}
      <div className="topbar m-enter">
        <button className="navbtn" aria-label={strings.back} onClick={flow.back}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <p className="topbar-req" title={request}>
          {request}
        </p>
        {total > 0 && <span className="cap">{strings.ofTotal(Math.min(questionIndex + 1, total), total)}</span>}
      </div>

      <section className="ask-hero q-main" aria-live="polite">
        {error ? (
          <div className="q-empty m-enter">
            <Logo size={64} />
            <p>{error}</p>
            <button className="btn" onClick={onRetry}>
              {strings.tryAgain}
            </button>
          </div>
        ) : !question ? (
          <QuestionSkeleton label={strings.thinking} />
        ) : (
          <>
            {/* Progress bar from the design system (.prog + .m-bar): the fill slides to the current question. */}
            <div
              className="prog m-bar q-prog"
              role="progressbar"
              aria-label={strings.questions}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={questionIndex + 1}
              style={{ '--p': (questionIndex + 1) / total } as React.CSSProperties}
            >
              <i />
            </div>

            <div key={question.id + questionIndex} className="q-body m-swap">
              <h2 id="q-title" className="rb">
                {question.text}
              </h2>
              <p className="cap rb">{question.why}</p>

              <div className="opts">
                {question.options.map((option, index) => (
                  <button
                    key={option}
                    className={`opt m-enter${flow.isPicked(option) ? ' on' : ''}`}
                    style={{ '--i': index } as React.CSSProperties}
                    onClick={() => flow.answer(option)}
                  >
                    {option}
                    <Icon name="check-bold" size={18} />
                  </button>
                ))}
              </div>

              <button className="skip rb" onClick={flow.skip}>
                {flow.skipLabel}
              </button>
            </div>
          </>
        )}
      </section>

      {question && (
        <Composer
          value={flow.ownAnswer}
          onChange={flow.setOwnAnswer}
          onSubmit={flow.answerOwn}
          label={strings.ownAnswer}
          placeholder={strings.ownPlaceholder}
          sendLabel={strings.sendAnswer}
          maxLength={MAX_ANSWER}
        />
      )}
    </main>
  );
}
