/* Output caps: a guide is ~2-4k tokens and questions well under 1k, so these only stop a runaway answer from
   eating a small prepaid budget. */
export const QUESTION_MAX_TOKENS = 1_500;

export const GUIDE_MAX_TOKENS = 8_000;

/** Sources: a cheap model reads web search results (OpenRouter's web plugin) and names the useful pages. */
export const SOURCES_MODEL = 'anthropic/claude-haiku-5.5';
export const SOURCES_SEARCH_RESULTS = 5;
/** Exa, not the model's own search: Exa returns every page it found as a citation with its text, while Claude's
 *  native search cites only when the model chooses to (a run on Dec 8 came back with 0 links). */
export const SOURCES_SEARCH_ENGINE = 'exa';
export const SOURCES_MAX_TOKENS = 900;
