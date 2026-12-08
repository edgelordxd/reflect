'use client';
import { MAX_PROFILE_ANSWER } from '@/lib/constants/profile';
import { Composer } from '../Composer';
import { Icon } from '../Icon';
import type { ProfileScreenProps } from './types';
import { useLogic } from './useLogic';

/* "About you" (design system: ProfileScreen): the same one-question-per-screen model as the clarifying questions.
   A tap answers and moves on, typing is always possible, Skip keeps what was there. Saved on the device at the end. */
export function ProfileScreen(props: ProfileScreenProps) {
  const { single = false, onBack } = props;
  const { strings, questions, questionIndex, question, currentAnswer, ...flow } = useLogic(props);

  if (!question) return null;

  return (
    <main className="wrap ask qs profile">
      <div className="topbar m-enter">
        <button className="navbtn" aria-label={strings.back} onClick={flow.back}>
          <Icon name="arrow-left-bold" size={22} />
        </button>
        <p className="topbar-req">{strings.aboutYou}</p>
        {!single && <span className="cap">{strings.ofTotal(questionIndex + 1, questions.length)}</span>}
      </div>

      <section className="ask-hero q-main" aria-live="polite">
        {!single && (
          <div
            className="prog m-bar q-prog"
            role="progressbar"
            aria-label={strings.aboutYou}
            aria-valuemin={0}
            aria-valuemax={questions.length}
            aria-valuenow={questionIndex + 1}
            style={{ '--p': (questionIndex + 1) / questions.length } as React.CSSProperties}
          >
            <i />
          </div>
        )}

        <div key={question.key} className="q-body m-swap">
          <h2 className="rb">{question.text}</h2>
          <p className="cap rb">{question.why}</p>

          {question.options.length > 0 && (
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
          )}

          {single ? (
            <>
              <button className="skip rb" onClick={onBack}>
                {strings.keepAsIs}
              </button>
              {currentAnswer && (
                <button className="skip rb" onClick={flow.removeAnswer}>
                  {strings.removeAnswer}
                </button>
              )}
            </>
          ) : (
            <button className="skip rb" onClick={flow.skip}>
              {strings.skip}
            </button>
          )}
        </div>
      </section>

      <Composer
        value={flow.ownAnswer}
        onChange={flow.setOwnAnswer}
        onSubmit={flow.answerOwn}
        label={question.text}
        placeholder={question.placeholder ?? strings.ownPlaceholder}
        sendLabel={strings.sendAnswer}
        maxLength={MAX_PROFILE_ANSWER}
      />
    </main>
  );
}
