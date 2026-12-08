'use client';
import { ROUND } from '@/lib/constants/logo-shape';
import type { LogoProps } from './types';
import { LEFT_HALF, LEFT_STROKE, LOGO_INK, STILL_RIGHT_HALF } from './constants';
import { useLogic } from './useLogic';

/* The logo: left half solid; the right half is the same shape cut by four thin waves (2 in the head, 2 in the shoulders).
   The waves breathe together: peaks rise and fall and drift a little, softly.
   The right half is plain vector geometry rebuilt each frame (src/lib/logo-shape.ts), so it is as sharp as the left half
   at any size; no mask or filter. Reduced motion and calm mode show the still icon. */

export function Logo({ size = 48, busy = false }: LogoProps) {
  const { rightHalfPath } = useLogic();

  return (
    <div
      className={`logo${busy ? ' busy' : ''}`}
      style={{ '--s': `${size}px` } as React.CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="44 41 132 150">
        <path d={LEFT_HALF} fill={LOGO_INK} stroke={LOGO_INK} strokeWidth={LEFT_STROKE} strokeLinejoin="round" />

        {/* Pieces shrunk by ROUND; the round-joined stroke grows them back, rounding every corner. */}
        <path
          ref={rightHalfPath}
          d={STILL_RIGHT_HALF}
          fill={LOGO_INK}
          stroke={LOGO_INK}
          strokeWidth={ROUND * 2}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
