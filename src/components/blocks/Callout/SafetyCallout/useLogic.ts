'use client';
import { useCallback, useContext, useState } from 'react';
import { GuideIdContext } from '../../../GuideScreen/GuideIdContext';

// Safety callouts already shown as a popup in this visit: switching tabs remounts blocks, the popup must not return.
const shownSafety = new Set<string>();

/** Shows the popup once per guide and warning, until "Got it". */
export function useLogic(title: string) {
  const guideId = useContext(GuideIdContext);
  const key = `${guideId ?? ''}:${title}`;
  const [open, setOpen] = useState(() => !shownSafety.has(key));

  const close = useCallback(() => {
    shownSafety.add(key);
    setOpen(false);
  }, [key]);

  return { open, close };
}
