import { describe, expect, it } from 'vitest';
import { guidePrompt } from './prompts';

describe('guidePrompt modes', () => {
  const answers = [{ question: 'Spare?', answer: 'Yes' }];
  it('asks for the short, plain version with simpler', () => {
    const prompt = guidePrompt('change a tyre', answers, { simpler: true });
    expect(prompt).toContain('SIMPLER VERSION');
    expect(prompt).toContain('2-4 minutes');
  });
  it('leaves it out by default and in an emergency', () => {
    expect(guidePrompt('change a tyre', answers)).not.toContain('SIMPLER');
    expect(guidePrompt('a burn', [], { urgent: true, simpler: true })).not.toContain('SIMPLER');
  });
});

describe('guidePrompt roadmap', () => {
  const step = { n: 2, title: 'Cut', goal: 'Pieces cut', stages: ['Measure', 'Cut', 'Sew'], parentId: 'p' };

  it('asks for a map of stages for a project, never in an emergency or for a stage', () => {
    expect(guidePrompt('sew shirts', [], { roadmap: true })).toContain('PROJECT ROADMAP');
    expect(guidePrompt('sew shirts', [], { roadmap: true, urgent: true })).not.toContain('PROJECT ROADMAP');
    expect(guidePrompt('sew shirts', [], { roadmap: true, step })).not.toContain('PROJECT ROADMAP');
  });

  it('writes one stage with the whole plan as context', () => {
    const prompt = guidePrompt('sew shirts', [], { step });
    expect(prompt).toContain('stage 2 only');
    expect(prompt).toContain('3. Sew');
    expect(prompt).toContain('moving on to stage 3');
    expect(prompt).toContain('the stage is mastered when');
  });
});

describe('guidePrompt facts from a search', () => {
  it('hands the found facts to the model and tells it to prefer them', () => {
    const prompt = guidePrompt(
      'register a sole proprietor',
      [],
      { expert: true },
      {},
      '- Group 3 limit 9 336 000 UAH (tax.gov.ua)',
    );
    expect(prompt).toContain('Facts from a web search');
    expect(prompt).toContain('9 336 000 UAH (tax.gov.ua)');
  });
  it('adds nothing without facts', () => {
    expect(guidePrompt('register a sole proprietor', [], { expert: true })).not.toContain('Facts from a web search');
  });
});
