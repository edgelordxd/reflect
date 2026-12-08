'use client';
import { useStrings } from '@/lib/i18n';
import { WaitLine } from '../WaitLine';
import type { GuideHeaderProps } from './types';

/**
 * Title and subtitle of the guide. Until they arrive, the same calm wait as the home screen (design system:
 * WaitingGuide): a plain title, and status lines that dissolve into each other next to a breathing dot.
 */
export function GuideHeader({ meta, writing, request }: GuideHeaderProps) {
  const strings = useStrings();

  return (
    <header className="g-head m-enter">
      {meta ? (
        <>
          <h1 className="g-title rb m-fade">{meta.title}</h1>
          {meta.subtitle && <p className="sub rb m-fade">{meta.subtitle}</p>}
        </>
      ) : !writing ? (
        // A finished or saved guide whose title line never arrived: the request stands in, never the wait.
        <h1 className="g-title rb">{request}</h1>
      ) : (
        <>
          <h1 className="g-title rb">{strings.guideWaitTitle}</h1>
          <WaitLine lines={strings.guideWaitLines} />
        </>
      )}
    </header>
  );
}
