'use client';
import { useContext } from 'react';
import { useStrings } from '@/lib/i18n';
import { RoadmapContext } from '../../GuideScreen/RoadmapContext';

/** The guide's roadmap actions, if any, and the stage button's label. */
export function useLogic() {
  const strings = useStrings();
  const actions = useContext(RoadmapContext);

  const isWritten = (index: number) => !!actions?.written.includes(index);

  return { strings, actions, isWritten };
}
