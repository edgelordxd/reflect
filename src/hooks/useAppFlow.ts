'use client';
import { useEffect, useRef, useState } from 'react';
import type { Answer, Questions } from '@/lib/schema';
import { fetchQuestions, OFFLINE_MESSAGE } from '@/lib/client';
import { loadGuides, type SavedGuide } from '@/lib/store';
import { shuffleTints, type Tint } from '@/lib/tint';
import { route } from '@/lib/route';
import { t } from '@/lib/i18n';

export type GuideStage = {
  name: 'guide';
  request: string;
  answers: Answer[];
  saved?: SavedGuide;
  detailed?: boolean;
  /** Changes for every new guide, so the guide screen starts fresh. */
  key: number;
  /** Back from filling in "About you": the guide says it was saved. */
  profileSaved?: boolean;
  /** An emergency: a short guide, with these first actions shown over it at once (src/lib/risk.ts). */
  urgent?: string;
  expert?: boolean;
};

export type Stage =
  | { name: 'ask' }
  | { name: 'library' }
  /** Not understood ("asdf"), or refused (not about learning): suggestions and a way to write it again. */
  | { name: 'unclear'; request: string; suggestions: string[]; refused?: boolean }
  | {
      name: 'questions';
      request: string;
      data: Questions | null;
      /** More questions are still being written (the first ones already show). */
      loading?: boolean;
      error?: string;
      /** Follow-up round after a first guide: its answers, and the guide to go back to. */
      deeper?: { prior: Answer[]; from: SavedGuide };
      /** Health, law, big money: the guide gets the "does not replace a specialist" note (src/lib/route.ts). */
      expert?: boolean;
    }
  | GuideStage
  /** "About you": from the menu (back to home) or from the offer at the end of a guide (back to that guide). */
  | { name: 'profile'; from?: SavedGuide; edit?: number }
  /** The overview of "About you" answers, from the menu once something is filled in. */
  | { name: 'profileView' };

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
            opened = true;
            setPending(false);
            setStage({ name: 'questions', request, data: r.data, loading: true, expert: r.expert });
          },
        }),
        t(),
      );
      if (!live()) return;
      if (r.kind === 'questions') {
        // Nothing to clarify: go straight to writing.
        if (!r.data.questions.length && !opened) setStage(newGuideStage(request, [], { expert: r.expert }));
        else setStage({ name: 'questions', request, data: r.data, loading: false, expert: r.expert });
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

  return {
    stage,
    setStage,
    saved,
    reloadSaved: () => setSaved(loadGuides()),
    tints,
    pending,
    ask,
    home,
    openSaved,
  };
}
