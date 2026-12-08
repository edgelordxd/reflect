'use client';
import { Icon } from '../../Icon';
import type { QuizProps } from './types';
import { useLogic } from './useLogic';

/** "Check yourself": optional questions, the right answer and why shown right after a tap. Never blocks the guide. */
export function Quiz({ block }: QuizProps) {
  const { strings, picked, pick, optionClass, right, finished } = useLogic(block);

  return (
    <figure className="panel vis quiz">
      <figcaption className="vis-head">
        <Icon name="question" size={18} />
        {block.title}
        <span className="vis-meta">
          {finished ? strings.quizScore(right, block.items.length) : strings.quizOptional}
        </span>
      </figcaption>

      <ol className="quiz-list">
        {block.items.map((item, question) => {
          const choice = picked[question];
          return (
            <li key={question} className="quiz-q">
              <p className="quiz-text">{item.question}</p>

              <div className="opts" role="group" aria-label={item.question}>
                {item.options.map((option, index) => (
                  <button
                    key={index}
                    className={optionClass(question, index)}
                    aria-pressed={choice === index}
                    disabled={choice !== undefined}
                    onClick={() => pick(question, index)}
                  >
                    {option}
                    <Icon name="check-bold" />
                  </button>
                ))}
              </div>

              {choice !== undefined && (
                <p className="quiz-why m-fade" role="status">
                  <b>{choice === item.answer ? strings.quizRight : strings.quizWrong}</b> {item.why}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
