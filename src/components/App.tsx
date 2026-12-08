'use client';
import { useEffect, useRef, useState } from 'react';
import type { Answer, Questions } from '@/lib/schema';
import { fetchQuestions, OFFLINE_EVENT, OFFLINE_MESSAGE } from '@/lib/client';
import { loadGuides, type SavedGuide } from '@/lib/store';
import { AskScreen } from './AskScreen';
import { QuestionsScreen } from './QuestionsScreen';
import { GuideScreen } from './GuideScreen';
import { LibraryScreen } from './LibraryScreen';
import { UnclearScreen } from './UnclearScreen';
import { OfflineScreen } from './OfflineScreen';
import { ProfileScreen } from './ProfileScreen';
import { ProfileView } from './ProfileView';
import { hasProfile } from '@/lib/profile';
import { setTint, shuffleTints, type Tint } from '@/lib/tint';
import { watchTextHalos } from '@/lib/text-halos';
import { firstActions } from '@/lib/risk';
import { route } from '@/lib/route';
import { t } from '@/lib/i18n';

type Stage =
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
  | {
      name: 'guide';
      request: string;
      answers: Answer[];
      saved?: SavedGuide;
      detailed?: boolean;
      key: number;
      /** Back from filling in "About you": the guide says it was saved. */
      profileSaved?: boolean;
      /** An emergency: a short guide, with the first actions shown over it at once (src/lib/risk.ts). */
      urgent?: string;
      expert?: boolean;
    }
  /** "About you": from the menu (back to home) or from the offer at the end of a guide (back to that guide). */
  | { name: 'profile'; from?: SavedGuide; edit?: number }
  /** The overview of "About you" answers, from the menu once something is filled in. */
  | { name: 'profileView' };

const REFINE = 'Change to the previous version';

/** One flow: ask → 3-5 questions → guide → optional follow-up round (1-3) → detailed guide; plus the library. State lives here, nothing global. */
export function App() {
  const [stage, setStage] = useState<Stage>({ name: 'ask' });
  const [saved, setSaved] = useState<SavedGuide[]>([]);
  // A new random colour order for every flow: question n takes tints[n] (follow-ups continue after the first round,
  // 5 + 3 = 8 colours at most), so no question repeats a colour.
  const [tints, setTints] = useState<Tint[]>([]);

  useEffect(() => {
    setSaved(loadGuides()); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  }, [stage.name]);
  // Review switch for the text blur strength: ?blur=a|b|c|off (default b, see .rb in app.css).
  useEffect(() => {
    const v = new URLSearchParams(location.search).get('blur');
    if (v) document.documentElement.dataset.blur = v;
  }, []);
  useEffect(() => watchTextHalos(), []);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [stage.name]);
  // Home and the guide keep the mixed home colours (user, 2026-12-07); questions and About you are tinted by their screens.
  useEffect(() => {
    // Questions and About you set their own step colours; parent effects run after the child's, so skip them here.
    if (stage.name !== 'questions' && stage.name !== 'profile') setTint(null);
  }, [stage.name]);

  // The home screen stays while the questions are being prepared (spinner in the send button); the questions screen
  // opens only once they are ready. A failure opens it with the error and a retry.
  const [pending, setPending] = useState(false);

  // Connection lost: the browser's offline event, or a request that failed on the network (client.ts).
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const off = () => setOffline(true);
    const on = () => setOffline(false);
    if (!navigator.onLine) off();
    addEventListener('offline', off);
    addEventListener('online', on);
    addEventListener(OFFLINE_EVENT, off);
    return () => {
      removeEventListener('offline', off);
      removeEventListener('online', on);
      removeEventListener(OFFLINE_EVENT, off);
    };
  }, []);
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
        if (!r.data.questions.length && !opened)
          setStage({ name: 'guide', request, answers: [], key: Date.now(), expert: r.expert });
        else setStage({ name: 'questions', request, data: r.data, loading: false, expert: r.expert });
      } else if (!opened) {
        // Happening to them now (a cut, a burn): no questions, first actions at once, a short emergency guide.
        if (r.kind === 'urgent')
          setStage({ name: 'guide', request, answers: [], key: Date.now(), urgent: r.firstActions });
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

  return (
    <>
      {screen()}
      {offline && <OfflineScreen onBack={() => setOffline(false)} />}
    </>
  );

  function screen() {
    switch (stage.name) {
      case 'ask':
        return (
          <AskScreen
            onAsk={ask}
            busy={pending}
            saved={saved}
            onLibrary={() => setStage({ name: 'library' })}
            onProfile={() => setStage(hasProfile() ? { name: 'profileView' } : { name: 'profile' })}
          />
        );
      case 'profile': {
        const from = stage.from;
        const back = (profileSaved: boolean) =>
          from
            ? setStage({
                name: 'guide',
                request: from.request,
                answers: from.answers,
                saved: from,
                key: from.at,
                profileSaved,
              })
            : home();
        // One answer changed from the overview goes back to the overview.
        if (stage.edit !== undefined)
          return (
            <ProfileScreen
              key={stage.edit}
              start={stage.edit}
              single
              onBack={() => setStage({ name: 'profileView' })}
              onDone={() => setStage({ name: 'profileView' })}
            />
          );
        return <ProfileScreen onBack={() => back(false)} onDone={() => back(true)} />;
      }
      case 'profileView':
        return <ProfileView onBack={home} onEdit={(edit) => setStage({ name: 'profile', edit })} />;
      case 'unclear':
        return (
          <UnclearScreen
            request={stage.request}
            suggestions={stage.suggestions}
            refused={stage.refused ?? false}
            busy={pending}
            onAsk={ask}
            onBack={home}
          />
        );
      case 'library':
        return (
          <LibraryScreen
            saved={saved}
            onBack={home}
            onChange={() => setSaved(loadGuides())}
            onOpen={(g) => {
              setTints(shuffleTints()); // a fresh colour order for a follow-up round from this guide
              setStage({ name: 'guide', request: g.request, answers: g.answers, saved: g, key: g.at });
            }}
          />
        );
      case 'questions':
        return (
          <QuestionsScreen
            request={stage.request}
            tints={stage.deeper ? tints.slice(5) : tints}
            deeper={!!stage.deeper}
            data={stage.data}
            loading={stage.loading ?? false}
            error={stage.error}
            onRetry={() => ask(stage.request)}
            onUrgent={(answers) =>
              setStage({
                name: 'guide',
                request: stage.request,
                answers,
                key: Date.now(),
                urgent: firstActions(stage.data, t()),
              })
            }
            onBack={() => {
              const from = stage.deeper?.from;
              if (from)
                setStage({ name: 'guide', request: from.request, answers: from.answers, saved: from, key: from.at });
              else home();
            }}
            onDone={(answers) =>
              setStage({
                name: 'guide',
                request: stage.request,
                answers: stage.deeper ? [...stage.deeper.prior, ...answers] : answers,
                detailed: !!stage.deeper,
                key: Date.now(),
                expert: stage.deeper ? stage.deeper.from.expert : stage.expert,
              })
            }
          />
        );
      case 'guide':
        return (
          <GuideScreen
            key={stage.key}
            request={stage.request}
            answers={stage.answers}
            saved={stage.saved}
            detailed={stage.detailed ?? stage.saved?.detailed ?? false}
            onHome={home}
            profileSaved={stage.profileSaved ?? false}
            urgent={!!stage.urgent}
            expert={stage.expert ?? stage.saved?.expert ?? false}
            firstActions={stage.urgent}
            onProfile={(from) => setStage({ name: 'profile', from })}
            onDeeper={(data, from) =>
              setStage({
                name: 'questions',
                request: from.request,
                data,
                deeper: { prior: from.answers.filter((a) => a.question !== REFINE), from },
              })
            }
            onRefine={(note) =>
              setStage({
                name: 'guide',
                request: stage.request,
                answers: [...stage.answers.filter((a) => a.question !== REFINE), { question: REFINE, answer: note }],
                detailed: stage.detailed ?? stage.saved?.detailed,
                key: Date.now(),
                expert: stage.expert ?? stage.saved?.expert,
              })
            }
          />
        );
    }
  }
}
