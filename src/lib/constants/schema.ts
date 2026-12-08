/** How dangerous the request may be for the person; see src/lib/risk.ts for what each one changes. */
export const RISKS = ['urgent', 'depends', 'none'] as const;

/** What kind of request it is; see src/lib/route.ts. */
export const INTENTS = ['learn', 'expert', 'unclear', 'refuse'] as const;

/** How big the request is: one guide, or a project of several stages (a roadmap); see src/lib/roadmap.ts. */
export const SCOPES = ['single', 'project'] as const;

/** A roadmap has 4-10 stages: fewer is one guide, more is too much to see at once (extra ones are cut). */
export const ROADMAP_MIN_STAGES = 4;
export const ROADMAP_MAX_STAGES = 10;
