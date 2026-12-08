import type { Question, Questions, Risk } from './schema';
import type { Dict } from './i18n';

/* Three safety branches. The model only says which class a request is in; this file decides what
   the person sees, so the safety flow is predictable and testable:
   - urgent  (I cut my finger): no questions, the first actions open at once, the guide is a short emergency one.
   - depends (a flat tyre): the app itself asks first whether it is happening right now; "right now" = urgent.
   - none    (bake a pie): the usual questions, no safety question and no warning. */

/** The id of the app's own first question for 'depends'. */
export const WHERE_ID = 'where-now';
/** Its first option, "It is happening right now", turns the flow into 'urgent'. */
export const NOW_OPTION = 0;
/** The questions stay within 3-5 with the app's question added. */
const MAX_QUESTIONS = 5;

/** A missing or unknown class counts as 'depends': an extra question costs less than a missed danger. */
export function readRisk(value: unknown): Risk {
  return value === 'urgent' || value === 'none' || value === 'depends' ? value : 'depends';
}

/** The app's own "Is it happening right now?" question, in the interface language. */
export function whereQuestion(strings: Dict): Question {
  return {
    id: WHERE_ID,
    text: strings.whereText,
    why: strings.whereWhy,
    options: [strings.whereNow, strings.whereSafe, strings.wherePlan],
  };
}

/** True when this answer to the app's question means the danger is happening now. */
export function isNow(question: Question, answer: string) {
  return question.id === WHERE_ID && answer === question.options[NOW_OPTION];
}

/** What the questions screen shows for the model's answer. Pure: called on every streamed snapshot. */
export function planQuestions(data: Questions, strings: Dict): Questions {
  const risk = readRisk(data.risk);
  if (risk === 'urgent') return { ...data, risk, count: 0, questions: [] };
  if (risk === 'none') return { ...data, risk, safety: null };

  // 'depends': the app's question first, then the model's own, still 5 at most.
  const modelQuestions = data.questions.filter((question) => question.id !== WHERE_ID).slice(0, MAX_QUESTIONS - 1);
  const count = data.count === undefined ? undefined : Math.min(data.count + 1, MAX_QUESTIONS);
  return { ...data, risk, count, questions: [whereQuestion(strings), ...modelQuestions] };
}

/** The first actions to show in an emergency; the app's own text if the model gave none. */
export function firstActions(data: Questions | null, strings: Dict) {
  return data?.safety?.trim() || strings.urgentFallback;
}
