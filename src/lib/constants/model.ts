/* Output caps: a guide is ~2-4k tokens and questions well under 1k, so these only stop a runaway answer from
   eating a small prepaid budget. */
export const QUESTION_MAX_TOKENS = 1_500;

export const GUIDE_MAX_TOKENS = 8_000;

/** Sources: a cheap model runs Anthropic's web search tool and names the useful pages. */
export const SOURCES_MODEL = 'claude-haiku-5-5';
/** One search is enough for 2-3 pages and keeps the cost per guide down (search is billed per use). */
export const SOURCES_MAX_SEARCHES = 1;
export const SOURCES_MAX_TOKENS = 900;
