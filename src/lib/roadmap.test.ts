import { describe, expect, it } from 'vitest';
import { findStageGuide, isProject, readStep } from './roadmap';
import type { SavedGuide } from '@/types/guide';

describe('isProject', () => {
  it('is a roadmap only for scope project', () => {
    expect(isProject({ scope: 'project' })).toBe(true);
    expect(isProject({ scope: 'single' })).toBe(false);
    expect(isProject({})).toBe(false);
    expect(isProject(null)).toBe(false);
  });
});

describe('readStep', () => {
  const step = {
    n: 2,
    title: 'Cut the fabric',
    goal: 'All pieces cut',
    stages: ['Measure', 'Cut the fabric'],
    parentId: 'p',
  };

  it('keeps a valid stage', () => {
    expect(readStep(step)).toEqual(step);
  });

  it('ignores a stage outside the plan, without a title or of the wrong shape', () => {
    expect(readStep({ ...step, n: 3 })).toBeUndefined();
    expect(readStep({ ...step, n: 0 })).toBeUndefined();
    expect(readStep({ ...step, title: ' ' })).toBeUndefined();
    expect(readStep('step 2')).toBeUndefined();
    expect(readStep(undefined)).toBeUndefined();
  });
});

describe('findStageGuide', () => {
  const guide = (id: string, step?: SavedGuide['step']): SavedGuide => ({
    id,
    request: 'sew shirts',
    answers: [],
    blocks: [],
    at: 1,
    step,
  });

  it('finds the stage of the same roadmap only', () => {
    const stage = guide('s', { n: 2, title: 'Cut', goal: '', stages: ['a', 'b'], parentId: 'p' });
    const guides = [guide('p'), stage];
    expect(findStageGuide(guides, 'p', 2)).toBe(stage);
    expect(findStageGuide(guides, 'p', 1)).toBeUndefined();
    expect(findStageGuide(guides, 'other', 2)).toBeUndefined();
  });
});
