'use client';
import { useStrings } from '@/lib/i18n';
import { BlockView } from '../../blocks';
import { WaitLine } from '../WaitLine';
import { GuideTabs } from './GuideTabs';
import { isSafety, splitSections } from './sections';
import type { GuideSectionsProps } from './types';

/** The guide's body: safety popups first, then one section per tab. */
export function GuideSections({ body, writing, waiting, end, onTab }: GuideSectionsProps) {
  const strings = useStrings(); // also re-renders on a language change: splitSections names the first section
  const sections = splitSections(body);

  // Below the newest block while writing: the same calm wait as before the first one.
  const tail = waiting && <WaitLine lines={strings.guideTailLines} />;

  const safetyPopups = body.flatMap((block, index) =>
    isSafety(block) ? [<BlockView key={index} block={block} />] : [],
  );

  return (
    <>
      {safetyPopups}

      {sections.length ? (
        <GuideTabs sections={sections} tail={tail} end={end} live={writing} onTab={onTab} />
      ) : (
        // The title is here but no section yet: wait below it.
        tail
      )}
    </>
  );
}
