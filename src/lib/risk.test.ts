import { describe, expect, it } from 'vitest';
import { firstActions, isNow, planQuestions, readRisk, WHERE_ID } from './risk';
import { DICT } from './i18n';
import type { Questions } from './schema';

const s = DICT.en;
const q = (id: string) => ({ id, text: id, why: 'why', options: ['a', 'b'] });
const base = (over: Partial<Questions>): Questions => ({
  unclear: false,
  suggestions: [],
  topic: 'x',
  safety: 'Press on the cut, call 112.',
  questions: [q('a'), q('b'), q('c')],
  count: 3,
  ...over,
});

describe('risk branches', () => {
  it('urgent: no questions at all', () => {
    const p = planQuestions(base({ risk: 'urgent' }), s);
    expect(p.questions).toEqual([]);
    expect(firstActions(p, s)).toBe('Press on the cut, call 112.');
  });

  it('depends: the app asks "right now?" first, and the total stays within 5', () => {
    const p = planQuestions(base({ risk: 'depends', questions: ['a', 'b', 'c', 'd', 'e'].map(q), count: 5 }), s);
    expect(p.questions[0]?.id).toBe(WHERE_ID);
    expect(p.questions).toHaveLength(5);
    expect(p.count).toBe(5);
    const where = p.questions[0]!;
    expect(isNow(where, s.whereNow)).toBe(true);
    expect(isNow(where, s.whereSafe)).toBe(false);
  });

  it('none: questions untouched, no warning', () => {
    const p = planQuestions(base({ risk: 'none' }), s);
    expect(p.questions.map((x) => x.id)).toEqual(['a', 'b', 'c']);
    expect(p.safety).toBeNull();
  });

  it('a missing or odd class is treated as depends', () => {
    expect(readRisk(undefined)).toBe('depends');
    expect(readRisk('high')).toBe('depends');
    expect(planQuestions(base({}), s).questions[0]?.id).toBe(WHERE_ID);
  });

  it('planning twice does not add the question twice (streamed snapshots)', () => {
    const once = planQuestions(base({ risk: 'depends' }), s);
    expect(planQuestions(once, s).questions.filter((x) => x.id === WHERE_ID)).toHaveLength(1);
  });

  it('falls back to the app text when the model gave no first actions', () => {
    expect(firstActions(base({ safety: null }), s)).toBe(s.urgentFallback);
  });
});
