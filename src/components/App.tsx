'use client';
import { useEffect, useState } from 'react';
import type { Answer, Questions } from '@/lib/schema';
import { fetchQuestions } from '@/lib/client';
import { loadGuides, type SavedGuide } from '@/lib/store';
import { AskScreen } from './AskScreen';
import { QuestionsScreen } from './QuestionsScreen';
import { GuideScreen } from './GuideScreen';

type Stage =
  | { name: 'ask' }
  | { name: 'questions'; request: string; data: Questions | null; error?: string }
  | { name: 'guide'; request: string; answers: Answer[]; saved?: SavedGuide; key: number };

/** Three screens, one flow: ask → (up to three questions) → guide. State lives here, nothing global. */
export function App() {
  const [stage, setStage] = useState<Stage>({ name: 'ask' });
  const [saved, setSaved] = useState<SavedGuide[]>([]);

  useEffect(() => {
    setSaved(loadGuides());
  }, [stage.name]);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [stage.name]);

  async function ask(request: string) {
    setStage({ name: 'questions', request, data: null });
    try {
      const data = await fetchQuestions(request);
      // Nothing to clarify: go straight to writing.
      if (!data.questions.length) return setStage({ name: 'guide', request, answers: [], key: Date.now() });
      setStage((s) => (s.name === 'questions' && s.request === request ? { ...s, data } : s));
    } catch (e) {
      setStage((s) => (s.name === 'questions' ? { ...s, error: (e as Error).message } : s));
    }
  }

  const home = () => setStage({ name: 'ask' });

  switch (stage.name) {
    case 'ask':
      return (
        <AskScreen
          onAsk={ask}
          saved={saved}
          onOpen={(g) => setStage({ name: 'guide', request: g.request, answers: g.answers, saved: g, key: g.at })}
          onChange={() => setSaved(loadGuides())}
        />
      );
    case 'questions':
      return (
        <QuestionsScreen
          request={stage.request}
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
