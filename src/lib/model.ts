import { anthropic } from '@ai-sdk/anthropic';
import { env } from '@/env';

/* Fast model for questions (they must appear in a couple of seconds), stronger one for the guide. */
export const questionModel = () => anthropic(env.QUESTION_MODEL);
export const guideModel = () => anthropic(env.GUIDE_MODEL);

/** Mock mode streams fixed fixtures: local work on the UI without a key, and a fallback demo. */
export const isMock = () => env.MOCK === '1' || !env.ANTHROPIC_API_KEY;
