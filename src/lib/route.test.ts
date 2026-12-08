import { describe, expect, it } from 'vitest';
import { isModelRefusal, readIntent, refusal, route } from './route';
import { DICT } from './i18n';
import type { Questions } from './schema';

const strings = DICT.en;
const question = (id: string) => ({ id, text: id, why: 'why', options: ['a', 'b'] });
const base = (over: Partial<Questions>): Questions => ({
  intent: 'learn',
  risk: 'none',
  suggestions: [],
  topic: 'x',
  safety: null,
  questions: [question('a'), question('b'), question('c')],
  ...over,
});

describe('route', () => {
  it('refuse: suggestions, no questions, even if the model wrote some', () => {
    const routed = route(base({ intent: 'refuse', suggestions: ['How to structure an essay', ''] }), strings);
    expect(routed).toEqual({ kind: 'refuse', suggestions: ['How to structure an essay'] });
  });

  it('unclear: guesses', () => {
    expect(route(base({ intent: 'unclear', suggestions: ['Change a tyre'] }), strings).kind).toBe('unclear');
  });

  it('project scope: the usual questions, then a roadmap', () => {
    const routed = route(base({ scope: 'project' }), strings);
    expect(routed.kind === 'questions' && routed.roadmap).toBe(true);
    const single = route(base({}), strings);
    expect(single.kind === 'questions' && single.roadmap).toBe(false);
  });

  it('refuse wins over urgent', () => {
    expect(route(base({ intent: 'refuse', risk: 'urgent' }), strings).kind).toBe('refuse');
  });

  it('urgent: first actions, no questions', () => {
    const routed = route(base({ risk: 'urgent', safety: 'Press on it.' }), strings);
    expect(routed).toEqual({ kind: 'urgent', firstActions: 'Press on it.' });
  });

  it('expert: usual questions, flagged for the specialist note', () => {
    const routed = route(base({ intent: 'expert' }), strings);
    expect(routed.kind === 'questions' && routed.expert).toBe(true);
  });

  it('a missing or odd intent is learn', () => {
    expect(readIntent(undefined)).toBe('learn');
    expect(readIntent('chat')).toBe('learn');
    const routed = route(base({ intent: undefined }), strings);
    expect(routed.kind === 'questions' && !routed.expert).toBe(true);
  });
});

describe('isModelRefusal', () => {
  it('an empty answer or a content filter is a refusal', () => {
    expect(isModelRefusal({}, 'stop')).toBe(true);
    expect(isModelRefusal({ intent: 'learn' }, 'content-filter')).toBe(true);
    expect(route(refusal('hack an account'), strings).kind).toBe('refuse');
  });

  it('a classified answer or a broken stream is not', () => {
    expect(isModelRefusal({ intent: 'learn' }, 'stop')).toBe(false);
    expect(isModelRefusal({ questions: [{ id: 'a' }] }, 'length')).toBe(false);
    expect(isModelRefusal({}, 'error')).toBe(false);
  });
});
