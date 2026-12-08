import type { Intent, Questions } from './schema';
import type { Dict } from './i18n';
import { firstActions, planQuestions } from './risk';
import { isProject } from './roadmap';
import { MAX_SUGGESTIONS, MAX_TOPIC } from './constants';

/* Where a first request goes. The model classifies it on two axes, intent and risk; this file alone
   decides the screen, so every branch is predictable and testable. In order:
   - refuse  (write my essay, harmful): a polite "can't help", with things to learn instead.
   - unclear (asdf): "What did you mean?" with guesses.
   - urgent  (I cut my finger): no questions, first actions and a call button, a short emergency guide.
   - questions: the usual flow; for 'depends' the app asks "Is this happening right now?" first (src/lib/risk.ts);
     for intent 'expert' (health, law, big money) the guide carries a fixed "does not replace a specialist" note;
     for scope 'project' (sew shirts) the guide is a roadmap of stages (src/lib/roadmap.ts). */

export type Route =
  | { kind: 'refuse' | 'unclear'; suggestions: string[] }
  | { kind: 'urgent'; firstActions: string }
  | { kind: 'questions'; data: Questions; expert: boolean; roadmap: boolean };

/** A missing or unknown intent counts as 'learn': the guide prompt keeps its own safety rules. */
export function readIntent(value: unknown): Intent {
  return value === 'expert' || value === 'unclear' || value === 'refuse' || value === 'learn' ? value : 'learn';
}

/** Up to three non-empty suggestions from the model, or none. */
export function readSuggestions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && !!item.trim()).slice(0, MAX_SUGGESTIONS);
}

export function route(raw: Questions, strings: Dict): Route {
  const intent = readIntent(raw.intent);
  if (intent === 'refuse' || intent === 'unclear')
    return { kind: intent, suggestions: readSuggestions(raw.suggestions) };

  const data = planQuestions(raw, strings);
  if (data.risk === 'urgent') return { kind: 'urgent', firstActions: firstActions(data, strings) };

  return { kind: 'questions', data, expert: intent === 'expert', roadmap: isProject(raw) };
}

/** The model declined to answer at all (a harmful request it refuses itself): no class and no questions came back,
    or the provider flagged it. The app shows its own refusal instead of generic questions and a failed guide. */
export function isModelRefusal(partial: Record<string, unknown>, finishReason: string | undefined): boolean {
  if (finishReason === 'content-filter') return true;
  return finishReason !== 'error' && !partial.intent && !(Array.isArray(partial.questions) && partial.questions.length);
}

/** What /api/questions returns for a request the model refused: the refuse screen, without suggestions. */
export function refusal(request: string): Questions {
  return {
    intent: 'refuse',
    suggestions: [],
    topic: request.slice(0, MAX_TOPIC),
    risk: 'none',
    safety: null,
    count: 0,
    questions: [],
  };
}
