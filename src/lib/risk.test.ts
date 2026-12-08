import { describe, expect, it } from 'vitest';
import { firstActions, isNow, planQuestions, readRisk } from './risk';
import { WHERE_ID } from './constants/risk';
import { DICT } from './i18n';
import type { Questions } from './schema';

const strings = DICT.en;
const question = (id: string) => ({ id, text: id, why: 'why', options: ['a', 'b'] });
const base = (over: Partial<Questions>): Questions => ({
  suggestions: [],
  topic: 'x',
  safety: 'Press on the cut, call 112.',
  questions: [question('a'), question('b'), question('c')],
  count: 3,
  ...over,
});

describe('risk branches', () => {
  it('urgent: no questions at all', () => {
    const plan = planQuestions(base({ risk: 'urgent' }), strings);
    expect(plan.questions).toEqual([]);
    expect(firstActions(plan, strings)).toBe('Press on the cut, call 112.');
  });

  it('depends: the app asks "right now?" first, and the total stays within 5', () => {
    const plan = planQuestions(
      base({ risk: 'depends', questions: ['a', 'b', 'c', 'd', 'e'].map(question), count: 5 }),
      strings,
    );
    expect(plan.questions[0]?.id).toBe(WHERE_ID);
    expect(plan.questions).toHaveLength(5);
    expect(plan.count).toBe(5);
    const where = plan.questions[0]!;
    expect(isNow(where, strings.whereNow)).toBe(true);
    expect(isNow(where, strings.whereSafe)).toBe(false);
  });

  it('none: questions untouched, no warning', () => {
    const plan = planQuestions(base({ risk: 'none' }), strings);
    expect(plan.questions.map((item) => item.id)).toEqual(['a', 'b', 'c']);
    expect(plan.safety).toBeNull();
  });

  it('a missing or odd class is treated as depends', () => {
    expect(readRisk(undefined)).toBe('depends');
    expect(readRisk('high')).toBe('depends');
    expect(planQuestions(base({}), strings).questions[0]?.id).toBe(WHERE_ID);
  });

  it('planning twice does not add the question twice (streamed snapshots)', () => {
    const once = planQuestions(base({ risk: 'depends' }), strings);
    expect(planQuestions(once, strings).questions.filter((item) => item.id === WHERE_ID)).toHaveLength(1);
  });

  it('falls back to the app text when the model gave no first actions', () => {
    expect(firstActions(base({ safety: null }), strings)).toBe(strings.urgentFallback);
  });
});
