import { TINTS } from '@/lib/constants/tint';
import type { Tint } from '@/lib/tint';

/** The first slide keeps the mixed background (null); every next one takes the palette's colours in turn, round and round. */
export function slideTint(index: number): Tint | null {
  if (index <= 0) return null;

  return TINTS[(index - 1) % TINTS.length] ?? null;
}
