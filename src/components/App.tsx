'use client';
import { useEffect, useState } from 'react';
import type { Answer, Questions } from '@/lib/schema';
import { fetchQuestions } from '@/lib/client';
import { loadGuides, type SavedGuide } from '@/lib/store';
import { AskScreen } from './AskScreen';
import { QuestionsScreen } from './QuestionsScreen';
import { GuideScreen } from './GuideScreen';
import { LibraryScreen } from './LibraryScreen';
import { setTint, shuffleTints, type Tint } from '@/lib/tint';
import { watchTextHalos } from '@/lib/text-halos';

type Stage =
  | { name: 'ask' }
  | { name: 'library' }
  | { name: 'questions'; request: string; data: Questions | null; error?: string }
  | { name: 'guide'; request: string; answers: Answer[]; saved?: SavedGuide; key: number };

/** One flow: ask → (up to three questions) → guide, plus the library of saved guides. State lives here, nothing global. */
export function App() {
  const [stage, setStage] = useState<Stage>({ name: 'ask' });
  const [saved, setSaved] = useState<SavedGuide[]>([]);
  // A new random colour order for every flow: question n takes tints[n], so no question repeats a colour.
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
  // Home and the guide keep the mixed home colours (user, 2026-12-07); only questions are tinted, by QuestionsScreen.
  useEffect(() => {
    if (stage.name !== 'questions') setTint(null);
  }, [stage.name]);

  // The home screen stays while the questions are being prepared (spinner in the send button); the questions screen
  // opens only once they are ready. A failure opens it with the error and a retry.
  const [pending, setPending] = useState(false);
  async function ask(request: string) {
    if (stage.name === 'ask') {
      setTints(shuffleTints());
      setPending(true);
    } else setStage({ name: 'questions', request, data: null }); // retry from the questions screen
    try {
      const data = await fetchQuestions(request);
      // Nothing to clarify: go straight to writing.
      if (!data.questions.length) setStage({ name: 'guide', request, answers: [], key: Date.now() });
      else setStage({ name: 'questions', request, data });
    } catch (e) {
      setStage({ name: 'questions', request, data: null, error: (e as Error).message });
    } finally {
      setPending(false);
    }
  }

  const home = () => setStage({ name: 'ask' });

  switch (stage.name) {
    case 'ask':
      return <AskScreen onAsk={ask} busy={pending} saved={saved} onLibrary={() => setStage({ name: 'library' })} />;
    case 'library':
      return (
        <LibraryScreen
          saved={saved}
          onBack={home}
          onChange={() => setSaved(loadGuides())}
          onOpen={(g) => {
            setTints(shuffleTints());
            setStage({ name: 'guide', request: g.request, answers: g.answers, saved: g, key: g.at });
          }}
        />
      );
    case 'questions':
      return (
        <QuestionsScreen
          request={stage.request}
          tints={tints}
          data={stage.data}
          error={stage.error}
          onRetry={() => ask(stage.request)}
          onBack={home}
          onDone={(answers) => setStage({ name: 'guide', request: stage.request, answers, key: Date.now() })}
        />
      );
    case 'guide':
      return (
        <GuideScreen
          key={stage.key}
          request={stage.request}
          answers={stage.answers}
          saved={stage.saved}
          onHome={home}
          onRefine={(note) =>
            setStage({
              name: 'guide',
              request: stage.request,
              answers: [...stage.answers.slice(0, 3), { question: 'Change to the previous version', answer: note }],
              key: Date.now(),
            })
          }
        />
      );
  }
}
