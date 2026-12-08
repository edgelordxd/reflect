'use client';
import { AskScreen } from '../AskScreen';
import { GuideScreen } from '../GuideScreen';
import { LibraryScreen } from '../LibraryScreen';
import { OfflineScreen } from '../OfflineScreen';
import { ProfileScreen } from '../ProfileScreen';
import { ProfileView } from '../ProfileView';
import { QuestionsScreen } from '../QuestionsScreen';
import { UnclearScreen } from '../UnclearScreen';
import { useLogic } from './useLogic';

/** Picks the screen for the current stage and wires its buttons to the flow (useLogic.ts, useFlow.ts). */
export function App() {
  const app = useLogic();
  const { flow, network } = app;
  const { stage, home } = flow;

  if (!flow.ready) return null;

  return (
    <>
      {screen()}
      {network.offline && <OfflineScreen onBack={network.dismiss} />}
    </>
  );

  function screen() {
    switch (stage.name) {
      case 'ask':
        return (
          <AskScreen
            onAsk={flow.ask}
            busy={flow.pending}
            saved={flow.saved}
            onLibrary={app.openLibrary}
            onProfile={app.openProfile}
          />
        );

      case 'profile':
        // One answer changed from the overview goes back to the overview.
        if (stage.edit !== undefined)
          return (
            <ProfileScreen
              key={stage.edit}
              start={stage.edit}
              single
              onBack={app.toProfileOverview}
              onDone={app.toProfileOverview}
            />
          );

        return (
          <ProfileScreen onBack={() => app.leaveProfile(stage, false)} onDone={() => app.leaveProfile(stage, true)} />
        );

      case 'profileView':
        return <ProfileView onBack={home} onEdit={app.editProfileAnswer} />;

      case 'unclear':
        return (
          <UnclearScreen
            request={stage.request}
            suggestions={stage.suggestions}
            refused={stage.refused ?? false}
            busy={flow.pending}
            onAsk={flow.ask}
            onBack={home}
          />
        );

      case 'library':
        return <LibraryScreen saved={flow.saved} onBack={home} onChange={flow.reloadSaved} onOpen={flow.openSaved} />;

      case 'questions':
        return (
          <QuestionsScreen
            request={stage.request}
            tints={app.questionsTints(stage)}
            deeper={!!stage.deeper}
            data={stage.data}
            loading={stage.loading ?? false}
            error={stage.error}
            onRetry={() => flow.ask(stage.request)}
            onUrgent={(answers) => app.writeUrgentGuide(stage, answers)}
            onBack={() => app.leaveQuestions(stage)}
            onDone={(answers) => app.writeGuide(stage, answers)}
          />
        );

      case 'guide': {
        const { detailed, expert, simpler, roadmap, step } = app.guideModes(stage);
        return (
          <GuideScreen
            key={stage.key}
            request={stage.request}
            answers={stage.answers}
            saved={stage.saved}
            detailed={detailed}
            simpler={simpler}
            roadmap={roadmap}
            step={step}
            onHome={home}
            onBack={() => app.leaveGuide(stage)}
            onOpenStage={(from, index) => app.openStage(stage, from, index)}
            onSwitchShape={() => app.switchShape(stage)}
            onNextStage={() => app.openNextStage(stage)}
            profileSaved={stage.profileSaved ?? false}
            urgent={!!stage.urgent}
            expert={expert}
            firstActions={stage.urgent}
            onProfile={app.openProfileFromGuide}
            onSaved={(guide) => flow.guideSaved(stage.key, guide)}
            onDeeper={app.openFollowUps}
            onSimpler={() => app.writeSimplerGuide(stage)}
          />
        );
      }
    }
  }
}
