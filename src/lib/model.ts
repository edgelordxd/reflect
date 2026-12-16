import { createAnthropic } from '@ai-sdk/anthropic';
import { env } from '@/env';
import { SOURCES_MAX_SEARCHES, SOURCES_MODEL } from './constants/model';

/*
 * Sonnet for both: the questions are the product's main promise, so they get the stronger model
 * too; the home screen's calm waiting state (design system: WaitingQuestions) covers the extra seconds.
 * Provider: the Anthropic API with ANTHROPIC_API_KEY; without a key the app runs in mock mode.
 */
// Pasted keys often carry spaces, quotes or a 'Bearer ' prefix; the header needs the bare key.
const apiKey = env.ANTHROPIC_API_KEY?.trim()
  .replace(/^["']|["']$/g, '')
  .replace(/^Bearer\s+/i, '');
const anthropic = createAnthropic({ apiKey });

export const questionModel = () => anthropic(env.QUESTION_MODEL);
export const guideModel = () => anthropic(env.GUIDE_MODEL);

/** Sources: a cheap model runs Anthropic's own web search; `result.sources` lists every page the search returned,
 *  not only the ones the model chose to cite. Web search must be enabled for the key's organization in the Console. */
export const sourcesModel = () => anthropic(SOURCES_MODEL);
export const sourcesTools = () => ({
  web_search: anthropic.tools.webSearch_20260318({ maxUses: SOURCES_MAX_SEARCHES }),
});

/** Mock mode streams fixed fixtures: local work on the UI without a key, and a fallback demo. */
export const isMock = () => env.MOCK === '1' || !apiKey;
