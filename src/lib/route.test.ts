import { describe, expect, it } from 'vitest';
import { isModelRefusal, readIntent, refusal, route } from './route';
import { DICT } from './i18n';
import type { Questions } from './schema';

const s = DICT.en;
const q = (id: string) => ({ id, text: id, why: 'why', options: ['a', 'b'] });
const base = (over: Partial<Questions>): Questions => ({
  intent: 'learn',
  risk: 'none',
  suggestions: [],
  topic: 'x',
  safety: null,
  questions: [q('a'), q('b'), q('c')],
  ...over,
});

describe('route', () => {
  it('refuse: suggestions, no questions, even if the model wrote some', () => {
    const r = route(base({ intent: 'refuse', suggestions: ['How to structure an essay', ''] }), s);
    expect(r).toEqual({ kind: 'refuse', suggestions: ['How to structure an essay'] });
  });

  it('unclear: guesses', () => {
    expect(route(base({ intent: 'unclear', suggestions: ['Change a tyre'] }), s).kind).toBe('unclear');
  });

  it('refuse wins over urgent', () => {
    expect(route(base({ intent: 'refuse', risk: 'urgent' }), s).kind).toBe('refuse');
  });

  it('urgent: first actions, no questions', () => {
    const r = route(base({ risk: 'urgent', safety: 'Press on it.' }), s);
    expect(r).toEqual({ kind: 'urgent', firstActions: 'Press on it.' });
  });

  it('expert: usual questions, flagged for the specialist note', () => {
    const r = route(base({ intent: 'expert' }), s);
    expect(r.kind === 'questions' && r.expert).toBe(true);
  });

  it('a missing or odd intent is learn', () => {
    expect(readIntent(undefined)).toBe('learn');
    expect(readIntent('chat')).toBe('learn');
    const r = route(base({ intent: undefined }), s);
    expect(r.kind === 'questions' && !r.expert).toBe(true);
  });
});

describe('isModelRefusal', () => {
  it('an empty answer or a content filter is a refusal', () => {
    expect(isModelRefusal({}, 'stop')).toBe(true);
    expect(isModelRefusal({ intent: 'learn' }, 'content-filter')).toBe(true);
    expect(route(refusal('hack an account'), s).kind).toBe('refuse');
  });

  it('a classified answer or a broken stream is not', () => {
    expect(isModelRefusal({ intent: 'learn' }, 'stop')).toBe(false);
    expect(isModelRefusal({ questions: [{ id: 'a' }] }, 'length')).toBe(false);
    expect(isModelRefusal({}, 'error')).toBe(false);
  });
});
