/* Output caps: a guide is ~2-4k tokens and questions well under 1k, so these only stop a runaway answer from
   eating a small prepaid budget. */
export const QUESTION_MAX_TOKENS = 1_500;

export const GUIDE_MAX_TOKENS = 8_000;
