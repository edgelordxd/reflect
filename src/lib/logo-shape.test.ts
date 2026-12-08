import { describe, expect, it } from 'vitest';
import { rightHalf } from '@/lib/logo-shape';

describe('rightHalf', () => {
  it('always has six closed pieces across the whole animation range', () => {
    for (const shift of [-8, -4, 0, 4, 8])
      for (const peakScale of [0.6, 1, 1.4]) {
        const path = rightHalf(shift, peakScale);
        expect(path.match(/M/g)).toHaveLength(6);
        expect(path.match(/Z/g)).toHaveLength(6);
        expect(path).not.toMatch(/NaN/);
      }
  });
});
