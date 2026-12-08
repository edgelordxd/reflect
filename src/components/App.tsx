'use client';
import { AskScreen } from './AskScreen';
import { QuestionsScreen } from './QuestionsScreen';
import { GuideScreen } from './GuideScreen';
import { LibraryScreen } from './LibraryScreen';
import { UnclearScreen } from './UnclearScreen';
import { OfflineScreen } from './OfflineScreen';
import { ProfileScreen } from './ProfileScreen';
import { ProfileView } from './ProfileView';
import { newGuideStage, savedGuideStage, useAppFlow } from '@/hooks/useAppFlow';
import { useOffline } from '@/hooks/useOffline';
import { usePageEffects } from '@/hooks/usePageEffects';
import type { Answer } from '@/lib/schema';
import { hasProfile } from '@/lib/profile';
import { firstActions } from '@/lib/risk';
import { t } from '@/lib/i18n';

/** Sent to the guide model as a question with the person's change ("simpler", ...) as its answer. Replaces the
    previous change, so a guide refined twice carries only the latest one. */
const CHANGE_QUESTION = 'Change to the previous version';
const withoutChange = (answers: Answer[]) => answers.filter((a) => a.question !== CHANGE_QUESTION);

/** Picks the screen for the current stage and wires its buttons to the flow (src/hooks/useAppFlow.ts). */
export function App() {
  const app = useAppFlow();
  const { stage, setStage, home } = app;
  const net = useOffline();
  usePageEffects(stage.name);
  if (!app.ready) return null;

  return (
    <>
      {screen()}
      {net.offline && <OfflineScreen onBack={net.dismiss} />}
    </>
  );

  function screen() {
    switch (stage.name) {
      case 'ask':
        return (
          <AskScreen
            onAsk={app.ask}
            busy={app.pending}
            saved={app.saved}
            onLibrary={() => setStage({ name: 'library' })}
            onProfile={() => setStage(hasProfile() ? { name: 'profileView' } : { name: 'profile' })}
          />
        );
      case 'profile': {
        const toOverview = () => setStage({ name: 'profileView' });
        // One answer changed from the overview goes back to the overview.
        if (stage.edit !== undefined)
          return <ProfileScreen key={stage.edit} start={stage.edit} single onBack={toOverview} onDone={toOverview} />;
        // From a guide's offer: back to that guide, which says the profile was saved.
        const from = stage.from;
        const back = (profileSaved: boolean) => (from ? setStage(savedGuideStage(from, profileSaved)) : home());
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
            busy={app.pending}
            onAsk={app.ask}
            onBack={home}
          />
        );
      case 'library':
        return <LibraryScreen saved={app.saved} onBack={home} onChange={app.reloadSaved} onOpen={app.openSaved} />;
      case 'questions': {
        const { request, deeper } = stage;
        return (
          <QuestionsScreen
            request={request}
            tints={deeper ? app.tints.slice(5) : app.tints}
            deeper={!!deeper}
            data={stage.data}
            loading={stage.loading ?? false}
            error={stage.error}
            onRetry={() => app.ask(request)}
            onUrgent={(answers) => setStage(newGuideStage(request, answers, { urgent: firstActions(stage.data, t()) }))}
            onBack={() => (deeper ? setStage(savedGuideStage(deeper.from)) : home())}
            onDone={(answers) =>
              setStage(
                deeper
                  ? newGuideStage(request, [...deeper.prior, ...answers], {
                      detailed: true,
                      expert: deeper.from.expert,
                    })
                  : newGuideStage(request, answers, { expert: stage.expert }),
              )
            }
          />
        );
      }
      case 'guide': {
        const detailed = stage.detailed ?? stage.saved?.detailed ?? false;
        const expert = stage.expert ?? stage.saved?.expert ?? false;
        return (
          <GuideScreen
            key={stage.key}
            request={stage.request}
            answers={stage.answers}
            saved={stage.saved}
            detailed={detailed}
            onHome={home}
            profileSaved={stage.profileSaved ?? false}
            urgent={!!stage.urgent}
            expert={expert}
            firstActions={stage.urgent}
            onProfile={(from) => setStage({ name: 'profile', from })}
            onSaved={(g) => app.guideSaved(stage.key, g)}
            onDeeper={(data, from) =>
              setStage({
                name: 'questions',
                request: from.request,
                data,
                deeper: { prior: withoutChange(from.answers), from },
              })
            }
            onRefine={(note) =>
              setStage(
                newGuideStage(
                  stage.request,
                  [...withoutChange(stage.answers), { question: CHANGE_QUESTION, answer: note }],
                  { detailed, expert },
                ),
              )
            }
          />
        );
      }
    }
  }
}
