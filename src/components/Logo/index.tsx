'use client';
import { ROUND } from '@/lib/logo-shape';
import type { LogoProps } from './types';
import { STILL_RIGHT_HALF, useLogic } from './useLogic';

/* The logo: left half solid; the right half is the same shape cut by four thin waves (2 in the head, 2 in the shoulders).
   The waves breathe together: peaks rise and fall and drift a little, softly.
   The right half is plain vector geometry rebuilt each frame (src/lib/logo-shape.ts), so it is as sharp as the left half
   at any size; no mask or filter. Reduced motion and calm mode show the still icon. */

/** Left half (gap 4, corners r7 via the stroke); the right half is its mirror. */
const LEFT_HALF = 'M101 49.83 A30 30 0 0 0 101 108.17 Z M101 183 L101 135.64 A59 55 0 0 0 51.48 183 Z';

export function Logo({ size = 48, busy = false }: LogoProps) {
  const { rightHalfPath } = useLogic();

  return (
    <div
      className={`logo${busy ? ' busy' : ''}`}
      style={{ '--s': `${size}px` } as React.CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="44 41 132 150">
        <path d={LEFT_HALF} fill="#141414" stroke="#141414" strokeWidth="14" strokeLinejoin="round" />

        {/* Pieces shrunk by ROUND; the round-joined stroke grows them back, rounding every corner. */}
        <path
          ref={rightHalfPath}
          d={STILL_RIGHT_HALF}
          fill="#141414"
          stroke="#141414"
          strokeWidth={ROUND * 2}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
