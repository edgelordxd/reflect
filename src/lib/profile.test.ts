import { describe, expect, it } from 'vitest';
import { cleanProfile, localProfileQuestions, profilePrompt } from '@/lib/profile';
import { DICT } from '@/lib/i18n';

describe('profile', () => {
  it('keeps only known, non-empty, short answers', () => {
    const profile = cleanProfile({ place: ' Kyiv ', age: '', evil: 'x', work: 'a'.repeat(500), time: 5 });
    expect(profile).toEqual({ place: 'Kyiv', work: 'a'.repeat(120) });
  });
  it('writes prompt lines only for what was answered', () => {
    expect(profilePrompt({})).toBe('');
    expect(profilePrompt({ place: 'Kyiv', budget: 'Middle ground' })).toContain(
      '- Lives in: Kyiv\n- Usual budget for something new: Middle ground',
    );
  });
});

describe('localProfileQuestions', () => {
  const byKey = (lang: 'en' | 'uk', timeZone?: string) =>
    Object.fromEntries(localProfileQuestions(DICT[lang], lang, timeZone).map((question) => [question.key, question]));

  it('offers the country of the time zone and budget ranges in its currency', () => {
    const questions = byKey('en', 'Europe/Kyiv');
    expect(questions.place?.options).toEqual(['Ukraine']);
    expect(questions.budget?.options).toHaveLength(3);
    expect(questions.budget?.options.join(' ')).toMatch(/UAH.*2,000|2,000.*UAH/);
    expect(questions.time?.options).toEqual(['Up to 2 hours', '3–5 hours', '6 hours or more']);
  });

  it('writes the options in the interface language', () => {
    const questions = byKey('uk', 'Europe/Warsaw');
    expect(questions.place?.options).toEqual(['Польща']);
    expect(questions.budget?.options[0]).toMatch(/^До 200/);
  });

  it('without a known time zone: no country to pick, budget in US dollars', () => {
    const questions = byKey('en', 'Asia/Unknown');
    expect(questions.place?.options).toEqual([]);
    expect(questions.budget?.options[0]).toBe('Up to US$50');
  });
});
