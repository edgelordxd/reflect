'use client';
import { useEffect, useRef, useState } from 'react';
import type { Block } from '@/lib/schema';
import { loadPhoto, streamGuide } from '@/lib/client';
import { saveGuide } from '@/lib/store';
import { applyRails, expertNote } from '@/lib/rails';
import { t } from '@/lib/i18n';
import type { Answer, GuideMode, SavedGuide } from '@/types/guide';

export type GuidePhase = 'loading' | 'streaming' | 'done' | 'error';

type Args = GuideMode & {
  request: string;
  answers: Answer[];
  /** A guide from the library: shown as it is, nothing is streamed until retry(). */
  saved?: SavedGuide;
  /** The first actions already on screen in an emergency; the rails reuse them. */
  firstActions?: string;
  /** Called once the finished guide is saved. */
  onSaved?: (g: SavedGuide) => void;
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
  firstActions,
  onSaved,
}: Args) {
  // Only the first value counts: a guide that finishes here is handed back as `saved`, which must not restart it.
  const [saved] = useState(savedProp);
  const savedRef = useRef(onSaved);
  useEffect(() => {
    savedRef.current = onSaved;
  });
  const [blocks, setBlocks] = useState<Block[]>(saved?.blocks ?? []);
  const [phase, setPhase] = useState<GuidePhase>(saved ? 'done' : 'loading');
  const [error, setError] = useState('');
  const [run, setRun] = useState(0);
  const [gid] = useState(() => saved?.id ?? crypto.randomUUID());

  const toSaved = (b: Block[]): SavedGuide => ({
    id: gid,
    request,
    answers,
    blocks: b,
    at: Date.now(),
    detailed,
    simpler,
    expert,
  });

  useEffect(() => {
    if (saved && run === 0) return;
    const ctrl = new AbortController();
    // Specialist topics open with the app's own note, never the model's words.
    let got: Block[] = expert ? [expertNote(t())] : [];
    streamGuide(
      request,
      answers,
      { detailed, simpler, urgent, expert },
      (e) => {
        if (e.kind === 'block') {
          if (e.block.type === 'photo') void loadPhoto(e.block.query); // search now, before its tab is opened
          got.push(e.block);
          setBlocks([...got]);
          setPhase('streaming');
        } else if (e.kind === 'done') {
          const railed = applyRails(got, { urgent, expert, firstActions }, t());
          if (railed.added.length) {
            console.warn('[guide] rails added missing blocks:', railed.added.join(', '));
            got = railed.blocks;
            setBlocks([...got]);
          }
          setPhase('done');
          const g: SavedGuide = { id: gid, request, answers, blocks: got, at: Date.now(), detailed, simpler, expert };
          saveGuide(g);
          savedRef.current?.(g);
        } else {
          setError(e.message);
          setPhase('error');
          if (got.length > 3)
            saveGuide({ id: gid, request, answers, blocks: got, at: Date.now(), detailed, simpler, expert });
        }
      },
      ctrl.signal,
    ).catch((err) => {
      if (ctrl.signal.aborted) return;
      console.error('[guide] stream failed', err);
      setError((err as Error).message);
      setPhase('error');
    });
    return () => ctrl.abort();
  }, [request, answers, saved, run, detailed, simpler, urgent, expert, firstActions, gid]);

  /** Starts again from empty blocks and 'loading'. */
  const retry = () => {
    setBlocks([]);
    setPhase('loading');
    setError('');
    setRun((r) => r + 1);
  };

  /** This guide as it is now, for screens that come back to it (follow-ups, "About you"). */
  const snapshot = () => toSaved(blocks);

  return { gid, blocks, phase, error, retry, snapshot };
}
