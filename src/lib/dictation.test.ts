import { describe, expect, it } from 'vitest';
import { joinDictation } from './dictation';

describe('joinDictation', () => {
  it('puts one space between typed text and speech', () => {
    expect(joinDictation('change a', ' flat tire ')).toBe('change a flat tire');
    expect(joinDictation('change a ', 'flat tire')).toBe('change a flat tire');
  });
  it('starts an empty input with the speech', () => {
    expect(joinDictation('', 'bake sourdough')).toBe('bake sourdough');
  });
  it('keeps the typed text while nothing is heard', () => {
    expect(joinDictation('mortgage', '  ')).toBe('mortgage');
  });
});
