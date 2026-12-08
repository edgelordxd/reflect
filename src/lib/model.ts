import { anthropic } from '@ai-sdk/anthropic';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { env } from '@/env';
import { SOURCES_MODEL, SOURCES_SEARCH_ENGINE, SOURCES_SEARCH_RESULTS } from './constants/model';

/*
 * Sonnet for both: the questions are the product's main promise, so they get the stronger model
 * too; the home screen's calm waiting state (design system: WaitingQuestions) covers the extra seconds.
 * Provider: the Anthropic key when set, otherwise OpenRouter (same Claude models), otherwise mock mode.
 */
// Pasted keys often carry spaces, quotes or a 'Bearer ' prefix; the header needs the bare key.
const routerKey = env.OPENROUTER_API_KEY?.trim()
  .replace(/^["']|["']$/g, '')
  .replace(/^Bearer\s+/i, '');
const openrouter = routerKey ? createOpenRouter({ apiKey: routerKey }) : null;

type Effort = 'none' | 'minimal';
const pick = (direct: string, routed: string, effort: Effort) =>
  env.ANTHROPIC_API_KEY || !openrouter
    ? anthropic(direct)
    : // Thinking before writing cost ~10 s before the first word. Sonnet on OpenRouter cannot turn it off
      // ("reasoning is mandatory"), so it gets the smallest effort; 'none' is for models that can (Haiku).
      openrouter(routed, { reasoning: effort === 'none' ? { enabled: false, effort } : { effort } });

export const questionModel = () => pick(env.QUESTION_MODEL, env.OPENROUTER_QUESTION_MODEL, 'minimal');
export const guideModel = () => pick(env.GUIDE_MODEL, env.OPENROUTER_GUIDE_MODEL, 'minimal');

/** Sources need web search, which only the OpenRouter route has here; without it a guide just shows none. */
export const sourcesModel = () =>
  openrouter
    ? openrouter(SOURCES_MODEL, {
        plugins: [{ id: 'web', engine: SOURCES_SEARCH_ENGINE, max_results: SOURCES_SEARCH_RESULTS }],
        reasoning: { enabled: false, effort: 'none' },
      })
    : null;

/** Mock mode streams fixed fixtures: local work on the UI without a key, and a fallback demo. */
export const isMock = () => env.MOCK === '1' || (!env.ANTHROPIC_API_KEY && !env.OPENROUTER_API_KEY);
