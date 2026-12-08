import type { Block, BlockOf } from './schema';
import type { Dict } from './i18n';

/* Output rails: after the model finishes a guide, code checks that the blocks a mode requires are
   there, and adds the app's own version of any that is missing. No second model call, so no extra wait.
   - urgent: steps of what to do now, and a "when to call for help" checklist (for: 'call').
   - expert: the "not a replacement for a specialist" note (added by the app up front) and a checklist of questions
     for the specialist (for: 'specialist'). */

export type Mode = { urgent?: boolean; expert?: boolean; firstActions?: string };

const has = (blocks: Block[], test: (block: Block) => boolean) => blocks.some(test);
const checklistFor = (purpose: 'call' | 'specialist') => (block: Block) =>
  block.type === 'checklist' && block.for === purpose;

export function expertNote(strings: Dict): BlockOf<'callout'> {
  return { type: 'callout', tone: 'note', title: strings.expertTitle, md: strings.expertText };
}

const isExpertNote = (strings: Dict) => (block: Block) =>
  block.type === 'callout' && block.title === strings.expertTitle;

/** The guide with every required block present, and the names of the rails that had to add one. */
export function applyRails(blocks: Block[], mode: Mode, strings: Dict): { blocks: Block[]; added: string[] } {
  const added: string[] = [];
  let result = blocks;
  if (mode.urgent) {
    if (!has(result, (block) => block.type === 'steps')) {
      // Before the first section: what to do now comes first.
      const firstHeading = result.findIndex((block) => block.type === 'heading');
      const steps: Block = {
        type: 'steps',
        title: strings.railStepsTitle,
        items: [{ title: strings.railStepsFirst, md: mode.firstActions?.trim() || strings.urgentFallback }],
      };
      result =
        firstHeading < 0
          ? [...result, steps]
          : [...result.slice(0, firstHeading), steps, ...result.slice(firstHeading)];
      added.push('steps');
    }
    if (!has(result, checklistFor('call'))) {
      result = [
        ...result,
        { type: 'heading', text: strings.railCallTitle, tab: strings.railCallTab },
        {
          type: 'checklist',
          title: strings.railCallTitle,
          for: 'call',
          items: strings.railCallItems.map((label) => ({ label })),
        },
      ];
      added.push('call');
    }
  }
  if (mode.expert) {
    if (!has(result, isExpertNote(strings))) {
      result = [expertNote(strings), ...result];
      added.push('note');
    }
    if (!has(result, checklistFor('specialist'))) {
      result = [
        ...result,
        { type: 'heading', text: strings.railAskTitle, tab: strings.railAskTab },
        {
          type: 'checklist',
          title: strings.railAskTitle,
          for: 'specialist',
          items: strings.railAskItems.map((label) => ({ label })),
        },
      ];
      added.push('specialist');
    }
  }
  return { blocks: result, added };
}
