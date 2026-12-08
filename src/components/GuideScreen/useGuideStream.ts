'use client';
import { useEffect, useRef, useState } from 'react';
import type { Block } from '@/lib/schema';
import { loadPhoto, streamGuide } from '@/lib/client';
import { saveGuide } from '@/lib/store';
import { applyRails, expertNote } from '@/lib/rails';
import { getStrings } from '@/lib/i18n';
import type { Answer, GuideMode, SavedGuide, Source } from '@/types/guide';
import type { GuidePhase } from './types';
import { MIN_BLOCKS_TO_KEEP } from './constants';

type Args = GuideMode & {
  request: string;
  answers: Answer[];
  /** A guide from the library: shown as it is, nothing is streamed until retry(). */
  saved?: SavedGuide;
  /** The first actions already on screen in an emergency; the rails reuse them. */
  firstActions?: string;
  /** Called once the finished guide is saved. */
  onSaved?: (guide: SavedGuide) => void;
};

/**
 * Streams one guide: blocks as they arrive, then the output rails (src/lib/rails.ts), then it is saved.
 * A cut-off guide keeps the blocks that arrived and is saved if it is long enough to be useful.
 */
export function useGuideStream({
  request,
  answers,
  saved: savedProp,
  detailed = false,
  simpler = false,
  urgent = false,
  expert = false,
  roadmap = false,
  step,
  firstActions,
  onSaved,
}: Args) {
  // Only the first value counts: a guide that finishes here is handed back as `saved`, which must not restart it.
  const [saved] = useState(savedProp);

  const latestOnSaved = useRef(onSaved);
  useEffect(() => {
    latestOnSaved.current = onSaved;
  });

  const [blocks, setBlocks] = useState<Block[]>(saved?.blocks ?? []);
  // Pages the server searched before writing (specialist topics), kept with the guide.
  const [sources, setSources] = useState<Source[] | undefined>(saved?.sources);
  const [phase, setPhase] = useState<GuidePhase>(saved ? 'done' : 'loading');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [guideId] = useState(() => saved?.id ?? crypto.randomUUID());

  const toSaved = (guideBlocks: Block[]): SavedGuide => ({
    id: guideId,
    request,
    answers,
    blocks: guideBlocks,
    at: Date.now(),
    detailed,
    simpler,
    expert,
    roadmap,
    step,
    sources,
  });

  useEffect(() => {
    if (saved && attempt === 0) return;

    const controller = new AbortController();

    // Specialist topics open with the app's own note, never the model's words.
    let received: Block[] = expert ? [expertNote(getStrings())] : [];
    let receivedSources: Source[] | undefined;

    const asSaved = (): SavedGuide => ({
      id: guideId,
      request,
      answers,
      blocks: received,
      at: Date.now(),
      detailed,
      simpler,
      expert,
      roadmap,
      step,
      sources: receivedSources,
    });

    streamGuide(
      request,
      answers,
      { detailed, simpler, urgent, expert, roadmap, step },
      (event) => {
        if (event.kind === 'block') {
          // Search photos now, before their tab is opened.
          if (event.block.type === 'photo') void loadPhoto(event.block.query);
          if (event.block.type === 'roadmap')
            for (const item of event.block.items) if (item.photo) void loadPhoto(item.photo);
          received.push(event.block);
          setBlocks([...received]);
          setPhase('streaming');
          return;
        }

        if (event.kind === 'sources') {
          receivedSources = event.sources;
          setSources(event.sources);
          return;
        }

        if (event.kind === 'done') {
          const railed = applyRails(received, { urgent, expert, firstActions }, getStrings());
          if (railed.added.length) {
            console.warn('[guide] rails added missing blocks:', railed.added.join(', '));
            received = railed.blocks;
            setBlocks([...received]);
          }

          setPhase('done');
          const finished = asSaved();
          saveGuide(finished);
          latestOnSaved.current?.(finished);
          return;
        }

        // An error event: keep what arrived, and save it if it is long enough to be useful.
        setError(event.message);
        setPhase('error');
        if (received.length > MIN_BLOCKS_TO_KEEP) saveGuide(asSaved());
      },
      controller.signal,
    ).catch((streamError) => {
      if (controller.signal.aborted) return;
      console.error('[guide] stream failed', streamError);
      setError((streamError as Error).message);
      setPhase('error');
    });

    return () => controller.abort();
  }, [request, answers, saved, attempt, detailed, simpler, urgent, expert, roadmap, step, firstActions, guideId]);

  /** Starts again from empty blocks and 'loading'. */
  const retry = () => {
    setBlocks([]);
    setSources(undefined);
    setPhase('loading');
    setError('');
    setAttempt((previous) => previous + 1);
  };

  /** This guide as it is now, for screens that come back to it (follow-ups, "About you"). */
  const snapshot = () => toSaved(blocks);

  return { guideId, blocks, sources, phase, error, retry, snapshot };
}
