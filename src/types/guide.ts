/* Types of a guide and of what travels between the browser and the API. Types inferred from zod schemas
   (Block, Questions) stay next to their schemas in src/lib/schema.ts. */
import type { Block, Questions } from '@/lib/schema';

export type Answer = { question: string; answer: string };

/** /api/questions streams NDJSON: a snapshot with every question complete so far, then one with done: true. */
export type QuestionsEvent = { data: Questions; done: boolean };

/** What the guide endpoint streams to the browser, one JSON object per line. */
export type GuideEvent =
  | { kind: 'block'; block: Block }
  | { kind: 'error'; message: string }
  | { kind: 'done'; stats?: Record<string, number | undefined> };

/* Finished guides live in localStorage: no accounts, no database, and they open offline. */
export type SavedGuide = {
  id: string;
  request: string;
  answers: Answer[];
  blocks: Block[];
  at: number;
  /** The detailed version, written after the follow-up questions. */
  detailed?: boolean;
  /** The short, plain version ("Simpler" at the end of a guide). */
  simpler?: boolean;
  /** Health, law, big money: written with the "does not replace a specialist" note (src/lib/route.ts). */
  expert?: boolean;
};

/** How the guide is written: the detailed version, a simpler one, an emergency guide, a specialist topic (src/lib/route.ts). */
export type GuideMode = { detailed?: boolean; simpler?: boolean; urgent?: boolean; expert?: boolean };

/** A photo found for a photo block (src/lib/photo.ts). */
export type Photo = {
  src: string;
  width: number;
  height: number;
  /** Author as the source gives it, plain text. */
  credit: string;
  /** e.g. "CC BY 2.0", "CC0", "Public domain". */
  license: string;
  /** The photo's page at the source: credit and licence terms live there. */
  link: string;
};
