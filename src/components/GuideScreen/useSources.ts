'use client';
import { useEffect, useState } from 'react';
import { fetchSources } from '@/lib/client';
import { needsSources } from '@/lib/sources';
import { loadGuides, saveGuide } from '@/lib/store';
import type { Block } from '@/lib/schema';
import type { Answer, SavedGuide, Source } from '@/types/guide';

type Args = {
  request: string;
  answers: Answer[];
  guideId: string;
  blocks: Block[];
  /** The guide is finished and saved: only then is it searched, once. */
  done: boolean;
  expert: boolean;
  urgent: boolean;
  saved?: SavedGuide;
};

/** Sources for laws, money and health: searched once after the guide is done, then kept with the saved guide. */
export function useSources({ request, answers, guideId, blocks, done, expert, urgent, saved }: Args) {
  const [sources, setSources] = useState<Source[]>(saved?.sources ?? []);
  const wanted = done && !urgent && !saved?.sources && needsSources(blocks, expert);

  useEffect(() => {
    if (!wanted) return;
    const controller = new AbortController();
    const title = blocks.find((block) => block.type === 'meta')?.title ?? '';

    void fetchSources(request, title, answers, controller.signal).then((found) => {
      if (controller.signal.aborted) return;
      setSources(found);

      // Kept with the guide (even an empty list), so reopening it does not search again.
      const stored = loadGuides().find((guide) => guide.id === guideId);
      if (stored) saveGuide({ ...stored, sources: found });
    });

    return () => controller.abort();
    // blocks are final once the guide is done; asking again for every render would repeat the search
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted, request, guideId]);

  return sources;
}
