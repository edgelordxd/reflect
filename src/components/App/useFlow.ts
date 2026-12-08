'use client';
import { useEffect, useRef, useState } from 'react';
import { fetchQuestions } from '@/lib/client';
import { OFFLINE_MESSAGE } from '@/lib/constants/client';
import { loadGuides } from '@/lib/store';
import { shuffleTints, type Tint } from '@/lib/tint';
import { route } from '@/lib/route';
import { getStrings } from '@/lib/i18n';
import { clearSession, loadSession, saveSession } from '@/lib/session';
import { ANSWERS_KEY, FLOW_KEY } from '@/lib/constants/session';
import type { SavedGuide } from '@/types/guide';
import type { Stage } from '@/types/flow';
import { forSession, newGuideStage, onlyWhileAsking, savedGuideStage } from './stages';
import type { Session } from './types';

/**
 * The app's one flow: ask → 3-5 questions → guide → optional follow-up round (1-3) → detailed guide; plus the library
 * and "About you". The current screen is one Stage value; nothing global.
 */
export function useFlow() {
  const [stage, setStage] = useState<Stage>({ name: 'ask' });
  const [saved, setSaved] = useState<SavedGuide[]>([]);

  // A new random colour order for every flow: question n takes tints[n] (follow-ups continue after the first round,
  // 5 + 3 = 8 colours at most), so no question repeats a colour.
  const [tints, setTints] = useState<Tint[]>([]);

  // The home screen stays while the questions are being prepared (breathing send button); the questions screen
  // opens with the first question. A failure opens it with the error and a retry.
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setSaved(loadGuides()); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  }, [stage.name]);

  // After a reload or pull-to-refresh: back to the same screen, answers and guide (sessionStorage, this tab only).
  // Nothing is drawn until then, so home never flashes before the restored screen.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const kept = loadSession<Session>(FLOW_KEY);
    if (kept?.stage?.name) {
      setStage(forSession(kept.stage)); // eslint-disable-line react-hooks/set-state-in-effect -- sessionStorage exists only in the browser
      setTints(Array.isArray(kept.tints) ? kept.tints : []);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveSession(FLOW_KEY, { stage: forSession(stage), tints } satisfies Session);

    // Answers in progress belong to the questions screen only.
    if (stage.name !== 'questions') clearSession(ANSWERS_KEY);
  }, [ready, stage, tints]);

  // Each ask is one flow; leaving it (home, back) makes its late answers stale, so they cannot reopen a screen.
  const flowId = useRef(0);

  async function ask(request: string) {
    const askId = ++flowId.current;
    const isCurrent = () => flowId.current === askId;

    if (stage.name === 'ask' || stage.name === 'unclear') {
      setTints(shuffleTints());
      setPending(true);
    } else {
      setStage({ name: 'questions', request, data: null }); // retry from the questions screen
    }

    let questionsShown = false;

    try {
      // The model only classifies the request; route() decides the screen (src/lib/route.ts).
      const routed = route(
        await fetchQuestions(request, {
          // The first question opens the screen while the model is still writing the rest.
          onUpdate: (partial) => {
            const partialRoute = route(partial, getStrings());
            if (!isCurrent() || partialRoute.kind !== 'questions' || !partialRoute.data.questions.length) return;

            const update: Stage = {
              name: 'questions',
              request,
              data: partialRoute.data,
              loading: true,
              expert: partialRoute.expert,
              roadmap: partialRoute.roadmap,
            };
            setPending(false);
            setStage(questionsShown ? onlyWhileAsking(update) : update);
            questionsShown = true;
          },
        }),
        getStrings(),
      );
      if (!isCurrent()) return;

      if (routed.kind === 'questions') {
        if (!routed.data.questions.length && !questionsShown) {
          // Nothing to clarify: go straight to writing.
          setStage(newGuideStage(request, [], { expert: routed.expert, roadmap: routed.roadmap }));
        } else {
          const update: Stage = {
            name: 'questions',
            request,
            data: routed.data,
            loading: false,
            expert: routed.expert,
            roadmap: routed.roadmap,
          };
          setStage(questionsShown ? onlyWhileAsking(update) : update);
        }
      } else if (!questionsShown) {
        if (routed.kind === 'urgent') {
          // Happening to them now (a cut, a burn): no questions, first actions at once, a short emergency guide.
          setStage(newGuideStage(request, [], { urgent: routed.firstActions }));
        } else {
          // Not understood ("Bb") or not about learning: suggestions instead of a guide.
          setStage({ name: 'unclear', request, suggestions: routed.suggestions, refused: routed.kind === 'refuse' });
        }
      }
    } catch (error) {
      if (!isCurrent()) return;
      const message = (error as Error).message;

      if (questionsShown) {
        // Some questions are already on screen: keep them and stop waiting for more.
        setStage((current) => (current.name === 'questions' ? { ...current, loading: false } : current));
        return;
      }

      // Offline: the connection screen covers it, so stay where the person was and keep what they typed.
      if (message === OFFLINE_MESSAGE) return;

      console.error('[app] questions failed', message);
      setStage({ name: 'questions', request, data: null, error: message });
    } finally {
      if (isCurrent()) setPending(false);
    }
  }

  const home = () => {
    flowId.current++;
    setPending(false);
    setStage({ name: 'ask' });
  };

  /** A guide from the library, with a fresh colour order for a follow-up round from it. */
  const openSaved = (guide: SavedGuide) => {
    setTints(shuffleTints());
    setStage(savedGuideStage(guide));
  };

  /** A new guide finished and was saved: a reload opens it as it is instead of writing it again. */
  const guideSaved = (key: number, guide: SavedGuide) =>
    setStage((current) => (current.name === 'guide' && current.key === key ? { ...current, saved: guide } : current));

  return {
    ready,
    stage,
    setStage,
    guideSaved,
    saved,
    reloadSaved: () => setSaved(loadGuides()),
    tints,
    pending,
    ask,
    home,
    openSaved,
  };
}
