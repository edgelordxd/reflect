'use client';
import { useEffect, useRef, useState } from 'react';
import type { Questions } from '@/lib/schema';
import { fetchQuestions } from '@/lib/client';
import type { Answer } from '@/types/guide';

/**
 * The follow-up round after a first guide. Fetched as soon as the guide is done, so the offer can say how many
 * questions the model chose (1-3) and opens at once. A tap before they arrive opens them the moment they do.
 */
export function useFollowUps(request: string, answers: Answer[], enabled: boolean, onOpen: (q: Questions) => void) {
  const [result, setResult] = useState<Questions | 'loading' | 'error' | null>(null);
  const [wanted, setWanted] = useState(false);
  // The latest callback, so a late answer opens the round with the guide as it is then.
  const openRef = useRef(onOpen);
  useEffect(() => {
    openRef.current = onOpen;
  });

  useEffect(() => {
    if (!enabled) return;
    const ctrl = new AbortController();
    setResult('loading'); // eslint-disable-line react-hooks/set-state-in-effect -- starts the request below
    fetchQuestions(request, { deeper: true, answers, signal: ctrl.signal })
      .then((q) => setResult(q.questions.length ? q : 'error'))
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        console.error('[guide] follow-up questions failed', err);
        setResult('error');
      });
    return () => ctrl.abort();
  }, [enabled, request, answers]);

  const ready = result && typeof result === 'object' ? result : null;
  useEffect(() => {
    if (wanted && ready) openRef.current(ready);
  }, [wanted, ready]);

  return {
    /** The questions, once they are here. */
    ready,
    failed: result === 'error',
    /** Tapped, waiting for the questions. */
    wanted,
    open: () => (ready ? onOpen(ready) : setWanted(true)),
  };
}
