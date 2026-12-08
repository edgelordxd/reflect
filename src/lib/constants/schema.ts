/** How dangerous the request may be for the person; see src/lib/risk.ts for what each one changes. */
export const RISKS = ['urgent', 'depends', 'none'] as const;

/** What kind of request it is; see src/lib/route.ts. */
export const INTENTS = ['learn', 'expert', 'unclear', 'refuse'] as const;
