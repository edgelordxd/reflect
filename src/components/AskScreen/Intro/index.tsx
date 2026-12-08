'use client';
import { APP_NAME } from '@/lib/constants/brand';
import { useStrings } from '@/lib/i18n';
import { Logo } from '../../Logo';
import type { IntroProps } from './types';
import { useLogic } from './useLogic';

/**
 * First visit only. The large logo, name and tagline softly appear centred in a column, hold, and dissolve;
 * then the compact header (logo + name) appears in the corner with the same dissolve.
 * The layout script sets html[data-intro] before paint, so the home screen starts hidden; reduced motion skips it.
 */
export function Intro({ onDone }: IntroProps) {
  const { tagline } = useStrings();
  const { box } = useLogic(onDone);

  return (
    <div className="intro" aria-hidden="true">
      <div ref={box} className="intro-box">
        <Logo size={112} />
        <h1>{APP_NAME}</h1>
        <p className="sub">{tagline}</p>
      </div>
    </div>
  );
}
