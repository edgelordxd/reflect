import type { Block, BlockOf } from './schema';
import type { Dict } from './i18n';

/* Output rails (user 2026-12-08): after the model finishes a guide, code checks that the blocks a mode requires are
   there, and adds the app's own version of any that is missing. No second model call, so no extra wait.
   - urgent: steps of what to do now, and a "when to call for help" checklist (for: 'call').
   - expert: the "not a replacement for a specialist" note (added by the app up front) and a checklist of questions
     for the specialist (for: 'specialist'). */

export type Mode = { urgent?: boolean; expert?: boolean; firstActions?: string };

const has = (blocks: Block[], f: (b: Block) => boolean) => blocks.some(f);
const checklistFor = (want: 'call' | 'specialist') => (b: Block) => b.type === 'checklist' && b.for === want;

export function expertNote(s: Dict): BlockOf<'callout'> {
  return { type: 'callout', tone: 'note', title: s.expertTitle, md: s.expertText };
}
const isExpertNote = (s: Dict) => (b: Block) => b.type === 'callout' && b.title === s.expertTitle;

/** The guide with every required block present, and the names of the rails that had to add one. */
export function applyRails(blocks: Block[], mode: Mode, s: Dict): { blocks: Block[]; added: string[] } {
  const added: string[] = [];
  let out = blocks;
  if (mode.urgent) {
    if (!has(out, (b) => b.type === 'steps')) {
      // Before the first section: what to do now comes first.
      const at = out.findIndex((b) => b.type === 'heading');
      const steps: Block = {
        type: 'steps',
        title: s.railStepsTitle,
        items: [{ title: s.railStepsFirst, md: mode.firstActions?.trim() || s.urgentFallback }],
      };
      out = at < 0 ? [...out, steps] : [...out.slice(0, at), steps, ...out.slice(at)];
      added.push('steps');
    }
    if (!has(out, checklistFor('call'))) {
      out = [
        ...out,
        { type: 'heading', text: s.railCallTitle, tab: s.railCallTab },
        { type: 'checklist', title: s.railCallTitle, for: 'call', items: s.railCallItems.map((label) => ({ label })) },
      ];
      added.push('call');
    }
  }
  if (mode.expert) {
    if (!has(out, isExpertNote(s))) {
      out = [expertNote(s), ...out];
      added.push('note');
    }
    if (!has(out, checklistFor('specialist'))) {
      out = [
        ...out,
        { type: 'heading', text: s.railAskTitle, tab: s.railAskTab },
        {
          type: 'checklist',
          title: s.railAskTitle,
          for: 'specialist',
          items: s.railAskItems.map((label) => ({ label })),
        },
      ];
      added.push('specialist');
    }
  }
  return { blocks: out, added };
}
