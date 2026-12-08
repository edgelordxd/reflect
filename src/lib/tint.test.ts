import { describe, expect, it } from 'vitest';
import { shuffleTints } from './tint';
import { TINTS } from './constants/tint';

describe('shuffleTints', () => {
  it('returns all 8 colours once, so steps never repeat a colour', () => {
    for (let run = 0; run < 50; run++) {
      const order = shuffleTints();
      expect(order).toHaveLength(8);
      expect(new Set(order).size).toBe(8);
      expect([...order].sort()).toEqual([...TINTS].sort());
    }
  });
  it('is random: different seeds give different orders', () => {
    const seq = (s: number) => () => (s = (s * 9301 + 49297) % 233280) / 233280;
    expect(shuffleTints(seq(1)).join()).not.toBe(shuffleTints(seq(7)).join());
  });
});
