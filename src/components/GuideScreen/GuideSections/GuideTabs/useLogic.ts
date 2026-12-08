'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import { useStrings } from '@/lib/i18n';
import type { ArrivalState } from '../types';
import type { GuideTabsProps } from './types';

/** Which tab is open, switching tabs, and the scroll that goes with it. */
export function useLogic({ sections, onTab }: GuideTabsProps) {
  const strings = useStrings();
  const [chosenTab, setChosenTab] = useState(0);
  const [arrived] = useState(() => new Map<number, ArrivalState>());
  const tabRow = useRef<HTMLElement>(null);

  // A tab chosen while fewer sections exist (a retry) falls back to the last one.
  const openTab = Math.min(chosenTab, Math.max(sections.length - 1, 0));
  const section = sections[openTab];
  const nextSection = sections[openTab + 1];
  const isLastTab = openTab === sections.length - 1;

  const goToTab = (tabIndex: number) => {
    setChosenTab(tabIndex);
    onTab?.(tabIndex);
  };

  // After a tab change the new section is on screen: open it from the very top, before it is painted, so it never
  // shows mid-page. Instant on purpose: the whole section changed, a long smooth scroll over it would only get in the
  // way (and on iOS it could stop half-way). The tab row slides the open tab into view on its own axis only.
  const shownTab = useRef(openTab);

  useLayoutEffect(() => {
    if (shownTab.current === openTab) return;
    shownTab.current = openTab;

    window.scrollTo({ top: 0, behavior: 'instant' });

    const row = tabRow.current;
    const tab = row?.children[openTab] as HTMLElement | undefined;
    if (row && tab) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      row.scrollTo({
        left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, // centred in the row
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [openTab]);

  return { strings, arrived, tabRow, openTab, section, nextSection, isLastTab, goToTab };
}
