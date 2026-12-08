import { describe, expect, it } from 'vitest';
import { toSnapshot } from './questions-stream';

const q = (id: string) => ({ id, text: `Q ${id}?`, why: 'Changes the steps.', options: ['A', 'B'] });

describe('questions snapshot', () => {
  it('waits while a question is incomplete', () => {
    expect(toSnapshot({ questions: [q('a'), { id: 'b', text: 'Half' }] }, 2, 'tyre', false)).toBeNull();
  });

  it('keeps complete questions and reads unknown classes safely', () => {
    const s = toSnapshot(
      { intent: 'weird', risk: 42, count: 3, questions: [q('a'), q('b')] },
      1,
      'Change a tyre',
      false,
    );
    expect(s?.questions.map((x) => x.id)).toEqual(['a']);
    expect(s?.intent).toBe('learn');
    expect(s?.risk).toBe('depends');
    expect(s?.count).toBe(3);
    expect(s?.topic).toBe('Change a tyre');
  });

  it('has no classes in the follow-up round', () => {
    const s = toSnapshot({ risk: 'urgent', questions: [q('a')] }, 1, 'tyre', true);
    expect(s?.risk).toBeUndefined();
    expect(s?.intent).toBeUndefined();
  });
});
