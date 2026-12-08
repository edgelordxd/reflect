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
  /** Pages the guide route searched before writing (specialist topics): shown as they are, no second search. */
  streamed?: Source[];
};

/** Sources under a guide. Specialist guides (laws, money, health) bring theirs from the search done before writing;
 *  other guides with a key number are searched once after they are done. Either way they are kept with the guide. */
export function useSources({ request, answers, guideId, blocks, done, expert, urgent, saved, streamed }: Args) {
  const [searched, setSearched] = useState<Source[]>(saved?.sources ?? []);
  const wanted = done && !urgent && !expert && !saved?.sources && needsSources(blocks);

  useEffect(() => {
    if (!wanted) return;
    const controller = new AbortController();
    const title = blocks.find((block) => block.type === 'meta')?.title ?? '';

    void fetchSources(request, title, answers, controller.signal).then((found) => {
      if (controller.signal.aborted) return;
      setSearched(found);

      // Kept with the guide (even an empty list), so reopening it does not search again.
      const stored = loadGuides().find((guide) => guide.id === guideId);
      if (stored) saveGuide({ ...stored, sources: found });
    });

    return () => controller.abort();
    // blocks are final once the guide is done; asking again for every render would repeat the search
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted, request, guideId]);

  return streamed?.length ? streamed : searched;
}
