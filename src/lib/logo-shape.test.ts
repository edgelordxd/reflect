import { describe, expect, it } from 'vitest';
import { rightHalf } from '@/lib/logo-shape';

describe('rightHalf', () => {
  it('always has six closed pieces across the whole animation range', () => {
    for (const dx of [-8, -4, 0, 4, 8])
      for (const k of [0.6, 1, 1.4]) {
        const d = rightHalf(dx, k);
        expect(d.match(/M/g)).toHaveLength(6);
        expect(d.match(/Z/g)).toHaveLength(6);
        expect(d).not.toMatch(/NaN/);
      }
  });
});
