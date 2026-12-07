import { anthropic } from '@ai-sdk/anthropic';

/* Fast model for questions (they must appear in a couple of seconds), stronger one for the guide. */
export const questionModel = () => anthropic(process.env.QUESTION_MODEL ?? 'claude-haiku-5-5');
export const guideModel = () => anthropic(process.env.GUIDE_MODEL ?? 'claude-sonnet-5-5');

/** Mock mode streams fixed fixtures: local work on the UI without a key, and a fallback demo. */
export const isMock = () => process.env.MOCK === '1' || !process.env.ANTHROPIC_API_KEY;
