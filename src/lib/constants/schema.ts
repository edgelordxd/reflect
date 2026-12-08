/** How dangerous the request may be for the person; see src/lib/risk.ts for what each one changes. */
export const RISKS = ['urgent', 'depends', 'none'] as const;

/** What kind of request it is; see src/lib/route.ts. */
export const INTENTS = ['learn', 'expert', 'unclear', 'refuse'] as const;

/** How big the request is: one guide, or a project of several stages (a roadmap); see src/lib/roadmap.ts. */
export const SCOPES = ['single', 'project'] as const;

/** A roadmap has 4-10 stages: fewer is one guide, more is too much to see at once (extra ones are cut). */
export const ROADMAP_MIN_STAGES = 4;
export const ROADMAP_MAX_STAGES = 10;

/** A knowledge check has 1-4 questions (the prompt asks for 2-4; extra ones are cut). */
export const QUIZ_MAX_QUESTIONS = 4;

/** Breakdown rows on a key-number card. */
export const STAT_MAX_ROWS = 8;
