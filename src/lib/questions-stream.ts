import { QuestionSchema, type Questions } from './schema';
import { readRisk } from './risk';
import { readIntent } from './route';
import { MAX_TOPIC } from './constants';
import { BROKEN_OPTION } from './constants/questions-stream';

/** Drops botched options, unless that would leave none: a question with one odd option beats one with no options. */
export function cleanOptions(options: string[]): string[] {
  const clean = options.filter((option) => !BROKEN_OPTION.test(option));
  if (clean.length < options.length) console.warn('[questions] dropped options', options.length - clean.length);
  return clean.length ? clean : options;
}

/**
 * One snapshot of the questions while the model is still writing them: the first `upTo` questions, each checked on
 * its own, plus the routing classes read safely. Null while any of those questions is still incomplete.
 * deeper (the follow-up round) has no classes: they belong to the first round only.
 */
export function toSnapshot(
  partial: Record<string, unknown>,
  upTo: number,
  request: string,
  deeper: boolean,
): Questions | null {
  const firstQuestions = (Array.isArray(partial.questions) ? partial.questions : []).slice(0, upTo);
  const valid = firstQuestions
    .map((question) => QuestionSchema.safeParse(question))
    .filter((parsed) => parsed.success)
    .map((parsed) => ({ ...parsed.data, options: cleanOptions(parsed.data.options) }));

  if (valid.length < upTo) return null;
  return {
    intent: deeper ? undefined : readIntent(partial.intent),
    suggestions: [],
    topic: typeof partial.topic === 'string' ? partial.topic : request.slice(0, MAX_TOPIC),
    risk: deeper ? undefined : readRisk(partial.risk),
    safety: typeof partial.safety === 'string' ? partial.safety : null,
    count: typeof partial.count === 'number' ? partial.count : undefined,
    questions: valid,
  };
}
