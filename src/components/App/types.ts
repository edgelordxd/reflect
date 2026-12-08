import type { Tint } from '@/lib/tint';
import type { Stage } from '@/types/flow';

/** What sessionStorage keeps for a reload (src/lib/session.ts). */
export type Session = { stage: Stage; tints: Tint[] };

/** The stage of one screen, narrowed by its name. */
export type StageOf<Name extends Stage['name']> = Extract<Stage, { name: Name }>;
