import { describe, expect, it } from 'vitest';
import { cleanOptions, toSnapshot } from './questions-stream';

const question = (id: string) => ({ id, text: `Q ${id}?`, why: 'Changes the steps.', options: ['A', 'B'] });

describe('questions snapshot', () => {
  it('waits while a question is incomplete', () => {
    expect(toSnapshot({ questions: [question('a'), { id: 'b', text: 'Half' }] }, 2, 'tyre', false)).toBeNull();
  });

  it('keeps complete questions and reads unknown classes safely', () => {
    const snapshot = toSnapshot(
      { intent: 'weird', risk: 42, count: 3, questions: [question('a'), question('b')] },
      1,
      'Change a tyre',
      false,
    );
    expect(snapshot?.questions.map((item) => item.id)).toEqual(['a']);
    expect(snapshot?.intent).toBe('learn');
    expect(snapshot?.risk).toBe('depends');
    expect(snapshot?.count).toBe(3);
    expect(snapshot?.topic).toBe('Change a tyre');
  });

  it('has no classes in the follow-up round', () => {
    const snapshot = toSnapshot({ risk: 'urgent', questions: [question('a')] }, 1, 'tyre', true);
    expect(snapshot?.risk).toBeUndefined();
    expect(snapshot?.intent).toBeUndefined();
  });
});

describe('cleanOptions', () => {
  it('drops options the model botched while streaming', () => {
    expect(
      cleanOptions(['Опыта нет', 'Шил�ю простые вещи', 'Шил(а) простые вещи — убрал: см. ниже', 'Умею шить']),
    ).toEqual(['Опыта нет', 'Умею шить']);
  });
  it('keeps ordinary options, and keeps all when every one looks broken', () => {
    expect(cleanOptions(['1-2 hours', 'A/B test', 'Lisbon'])).toEqual(['1-2 hours', 'A/B test', 'Lisbon']);
    expect(cleanOptions(['Готов(а)'])).toEqual(['Готов(а)']);
  });
});
