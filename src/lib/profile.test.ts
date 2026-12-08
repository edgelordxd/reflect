import { describe, expect, it } from 'vitest';
import { cleanProfile, profilePrompt } from '@/lib/profile';

describe('profile', () => {
  it('keeps only known, non-empty, short answers', () => {
    const profile = cleanProfile({ place: ' Kyiv ', age: '', evil: 'x', work: 'a'.repeat(500), time: 5 });
    expect(profile).toEqual({ place: 'Kyiv', work: 'a'.repeat(120) });
  });
  it('writes prompt lines only for what was answered', () => {
    expect(profilePrompt({})).toBe('');
    expect(profilePrompt({ place: 'Kyiv', budget: 'Middle ground' })).toContain(
      '- Lives in: Kyiv\n- Usual budget: Middle ground',
    );
  });
});
