'use client';
import { useEffect, useRef, useState } from 'react';
import { fetchQuestions, OFFLINE_MESSAGE } from '@/lib/client';
import { loadGuides } from '@/lib/store';
import { shuffleTints, type Tint } from '@/lib/tint';
import { route } from '@/lib/route';
import { t } from '@/lib/i18n';
import { ANSWERS_KEY, clearSession, FLOW_KEY, loadSession, saveSession } from '@/lib/session';
import type { Answer, SavedGuide } from '@/types/guide';
import type { GuideStage, Stage } from '@/types/flow';

/** A saved guide, opened as it is. */
export const savedGuideStage = (g: SavedGuide, profileSaved?: boolean): GuideStage => ({
  name: 'guide',
  request: g.request,
  answers: g.answers,
  saved: g,
  key: g.at,
  profileSaved,
});

/** A guide to write now. */
export const newGuideStage = (request: string, answers: Answer[], more: Partial<GuideStage> = {}): GuideStage => ({
  name: 'guide',
  request,
  answers,
  key: Date.now(),
  ...more,
});

/** What a reload can come back to. Questions still loading lost their stream, so they stop waiting; a questions screen
    with nothing on it yet (a retry in progress) goes back home. A guide being written starts writing again. */
function forSession(stage: Stage): Stage {
  if (stage.name !== 'questions') return stage;
  if (!stage.data && !stage.error) return { name: 'ask' };
  return { ...stage, loading: false };
}

type Session = { stage: Stage; tints: Tint[] };

/** Late questions update the questions screen only while the person is still on it: once they skipped, answered the
    last one or went on to the guide, the rest of the stream must not pull them back. */
const stillAsking =
  (update: Stage) =>
  (s: Stage): Stage =>
    s.name === 'questions' && !s.deeper ? update : s;

/**
 * The app's one flow: ask → 3-5 questions → guide → optional follow-up round (1-3) → detailed guide; plus the library
 * and "About you". The current screen is one Stage value; nothing global.
 */
export function useAppFlow() {
  const [stage, setStage] = useState<Stage>({ name: 'ask' });
  const [saved, setSaved] = useState<SavedGuide[]>([]);
  // A new random colour order for every flow: question n takes tints[n] (follow-ups continue after the first round,
  // 5 + 3 = 8 colours at most), so no question repeats a colour.
  const [tints, setTints] = useState<Tint[]>([]);
  // The home screen stays while the questions are being prepared (spinner in the send button); the questions screen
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
  const flow = useRef(0);

  async function ask(request: string) {
    const id = ++flow.current;
    const live = () => flow.current === id;
    if (stage.name === 'ask' || stage.name === 'unclear') {
      setTints(shuffleTints());
      setPending(true);
    } else setStage({ name: 'questions', request, data: null }); // retry from the questions screen
    let opened = false;
    try {
      // The model only classifies the request; route() decides the screen (src/lib/route.ts).
      const r = route(
        await fetchQuestions(request, {
          // The first question opens the screen while the model is still writing the rest.
          onUpdate: (raw) => {
            const r = route(raw, t());
            if (!live() || r.kind !== 'questions' || !r.data.questions.length) return;
            const update: Stage = { name: 'questions', request, data: r.data, loading: true, expert: r.expert };
            setPending(false);
            setStage(opened ? stillAsking(update) : update);
            opened = true;
          },
        }),
        t(),
      );
      if (!live()) return;
      if (r.kind === 'questions') {
        // Nothing to clarify: go straight to writing.
        if (!r.data.questions.length && !opened) setStage(newGuideStage(request, [], { expert: r.expert }));
        else {
          const update: Stage = { name: 'questions', request, data: r.data, loading: false, expert: r.expert };
          setStage(opened ? stillAsking(update) : update);
        }
      } else if (!opened) {
        // Happening to them now (a cut, a burn): no questions, first actions at once, a short emergency guide.
        if (r.kind === 'urgent') setStage(newGuideStage(request, [], { urgent: r.firstActions }));
        // Not understood ("Bb") or not about learning: suggestions instead of a guide.
        else setStage({ name: 'unclear', request, suggestions: r.suggestions, refused: r.kind === 'refuse' });
      }
    } catch (e) {
      if (!live()) return;
      if (opened) {
        // Some questions are already on screen: keep them and stop waiting for more.
        setStage((s) => (s.name === 'questions' ? { ...s, loading: false } : s));
        return;
      }
      // Offline: the connection screen covers it, so stay where the person was and keep what they typed.
      if ((e as Error).message === OFFLINE_MESSAGE) return;
      console.error('[app] questions failed', (e as Error).message);
      setStage({ name: 'questions', request, data: null, error: (e as Error).message });
    } finally {
      if (live()) setPending(false);
    }
  }

  const home = () => {
    flow.current++;
    setPending(false);
    setStage({ name: 'ask' });
  };

  /** A guide from the library, with a fresh colour order for a follow-up round from it. */
  const openSaved = (g: SavedGuide) => {
    setTints(shuffleTints());
    setStage(savedGuideStage(g));
  };

  /** A new guide finished and was saved: a reload opens it as it is instead of writing it again. */
  const guideSaved = (key: number, g: SavedGuide) =>
    setStage((s) => (s.name === 'guide' && s.key === key ? { ...s, saved: g } : s));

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
