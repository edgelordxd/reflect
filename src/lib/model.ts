import { anthropic } from '@ai-sdk/anthropic';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { env } from '@/env';

/*
 * Sonnet for both (user 2026-12-08): the questions are the product's main promise, so they get the stronger model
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

/* Output caps: a guide is ~2-4k tokens and questions well under 1k, so these only stop a runaway answer from
   eating a small prepaid budget. */
export const QUESTION_MAX_TOKENS = 1_500;
export const GUIDE_MAX_TOKENS = 8_000;

/** Mock mode streams fixed fixtures: local work on the UI without a key, and a fallback demo. */
export const isMock = () => env.MOCK === '1' || (!env.ANTHROPIC_API_KEY && !env.OPENROUTER_API_KEY);
