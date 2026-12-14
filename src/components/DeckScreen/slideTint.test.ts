import { describe, expect, it } from 'vitest';
import { TINTS } from '@/lib/constants/tint';
import { slideTint } from './slideTint';

describe('slideTint', () => {
  it('keeps the first slide mixed', () => {
    expect(slideTint(0)).toBeNull();
  });

  it('walks the palette in order from the second slide', () => {
    expect(slideTint(1)).toBe(TINTS[0]);
    expect(slideTint(TINTS.length)).toBe(TINTS[TINTS.length - 1]);
  });

  it('starts the palette again when it runs out', () => {
    expect(slideTint(TINTS.length + 1)).toBe(TINTS[0]);
    expect(slideTint(TINTS.length + 2)).toBe(TINTS[1]);
  });
});
