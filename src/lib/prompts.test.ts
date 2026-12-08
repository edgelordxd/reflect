import { describe, expect, it } from 'vitest';
import { guidePrompt } from './prompts';

describe('guidePrompt modes', () => {
  const answers = [{ question: 'Spare?', answer: 'Yes' }];
  it('asks for the short, plain version with simpler', () => {
    const prompt = guidePrompt('change a tyre', answers, false, {}, false, false, true);
    expect(prompt).toContain('SIMPLER VERSION');
    expect(prompt).toContain('2-4 minutes');
  });
  it('leaves it out by default and in an emergency', () => {
    expect(guidePrompt('change a tyre', answers)).not.toContain('SIMPLER');
    expect(guidePrompt('a burn', [], false, {}, true, false, true)).not.toContain('SIMPLER');
  });
});
