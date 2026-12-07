import { anthropic } from '@ai-sdk/anthropic';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { env } from '@/env';

/*
 * Fast model for questions (they must appear in a couple of seconds), stronger one for the guide.
 * Provider: the Anthropic key when set, otherwise OpenRouter (same Claude models), otherwise mock mode.
 */
// Pasted keys often carry spaces, quotes or a 'Bearer ' prefix; the header needs the bare key.
const routerKey = env.OPENROUTER_API_KEY?.trim()
  .replace(/^["']|["']$/g, '')
  .replace(/^Bearer\s+/i, '');
const openrouter = routerKey ? createOpenRouter({ apiKey: routerKey }) : null;

/** Shape of the configured key for debugging (never the key itself). */
export const keyShape = () =>
  routerKey
    ? `openrouter key: ${routerKey.length} chars, ${routerKey.startsWith('sk-or-') ? 'sk-or- prefix' : 'no sk-or- prefix'}, raw ${env.OPENROUTER_API_KEY!.length} chars`
    : env.ANTHROPIC_API_KEY
      ? 'anthropic key'
      : 'no key';
const pick = (direct: string, routed: string) =>
  env.ANTHROPIC_API_KEY || !openrouter ? anthropic(direct) : openrouter(routed);

export const questionModel = () => pick(env.QUESTION_MODEL, env.OPENROUTER_QUESTION_MODEL);
export const guideModel = () => pick(env.GUIDE_MODEL, env.OPENROUTER_GUIDE_MODEL);

/* Output caps: a guide is ~2-4k tokens and questions well under 1k, so these only stop a runaway answer from
   eating a small prepaid budget. */
export const QUESTION_MAX_TOKENS = 1_500;
export const GUIDE_MAX_TOKENS = 8_000;

/** Mock mode streams fixed fixtures: local work on the UI without a key, and a fallback demo. */
export const isMock = () => env.MOCK === '1' || (!env.ANTHROPIC_API_KEY && !env.OPENROUTER_API_KEY);
