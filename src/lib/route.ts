import type { Intent, Questions } from './schema';
import type { Dict } from './i18n';
import { firstActions, planQuestions } from './risk';

/* Where a first request goes (user 2026-12-08). The model classifies it on two axes, intent and risk; this file alone
   decides the screen, so every branch is predictable and testable. In order:
   - refuse  (write my essay, harmful): a polite "can't help", with things to learn instead.
   - unclear (asdf): "What did you mean?" with guesses.
   - urgent  (I cut my finger): no questions, first actions and a call button, a short emergency guide.
   - questions: the usual flow; for 'depends' the app asks "Is this happening right now?" first (src/lib/risk.ts);
     for intent 'expert' (health, law, big money) the guide carries a fixed "does not replace a specialist" note. */

export type Route =
  | { kind: 'refuse' | 'unclear'; suggestions: string[] }
  | { kind: 'urgent'; firstActions: string }
  | { kind: 'questions'; data: Questions; expert: boolean };

/** A missing or unknown intent counts as 'learn': the guide prompt keeps its own safety rules. */
export function readIntent(v: unknown): Intent {
  return v === 'expert' || v === 'unclear' || v === 'refuse' || v === 'learn' ? v : 'learn';
}

export function readSuggestions(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && !!x.trim()).slice(0, 3) : [];
}

export function route(raw: Questions, s: Dict): Route {
  const intent = readIntent(raw.intent);
  if (intent === 'refuse' || intent === 'unclear')
    return { kind: intent, suggestions: readSuggestions(raw.suggestions) };
  const data = planQuestions(raw, s);
  if (data.risk === 'urgent') return { kind: 'urgent', firstActions: firstActions(data, s) };
  return { kind: 'questions', data, expert: intent === 'expert' };
}
