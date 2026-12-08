/* Types of a guide and of what travels between the browser and the API. Types inferred from zod schemas
   (Block, Questions) stay next to their schemas in src/lib/schema.ts. */
import type { Block, Questions } from '@/lib/schema';

export type Answer = { question: string; answer: string };

/** /api/questions streams NDJSON: a snapshot with every question complete so far, then one with done: true. */
export type QuestionsEvent = { data: Questions; done: boolean };

/** What the guide endpoint streams to the browser, one JSON object per line. */
export type GuideEvent =
  | { kind: 'block'; block: Block }
  | { kind: 'sources'; sources: Source[] }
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
  /** A project's map of stages instead of one guide (src/lib/roadmap.ts). */
  roadmap?: boolean;
  /** The detailed guide for one stage of a roadmap. */
  step?: RoadmapStep;
  /** Web pages found by a search after the guide was written (src/lib/sources.ts); never written by the model. */
  sources?: Source[];
};

/** A real web page behind a guide's facts, from search results. */
export type Source = { url: string; title: string; domain: string };

/** One stage of a roadmap, opened as its own guide: which stage, and the whole plan for context. */
export type RoadmapStep = {
  /** Stage number, from 1. */
  n: number;
  title: string;
  goal: string;
  /** Titles of every stage in order, so the stage guide knows what comes before and after it. */
  stages: string[];
  /** The roadmap guide it belongs to: back goes there, and an opened stage is found again in the library. */
  parentId: string;
};

/** How the guide is written: the detailed version, a simpler one, an emergency guide, a specialist topic (src/lib/route.ts). */
export type GuideMode = {
  detailed?: boolean;
  simpler?: boolean;
  urgent?: boolean;
  expert?: boolean;
  roadmap?: boolean;
  step?: RoadmapStep;
};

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
