/* Big topics as a roadmap. The model only says how big a request is (scope: single | project); this file decides what
   follows: a project gets a map of 4-10 stages instead of one guide, and each stage opens its own detailed guide. */
import type { Questions } from './schema';
import type { RoadmapStep, SavedGuide } from '@/types/guide';
import { ROADMAP_MAX_STAGES } from './constants/schema';
import { MAX_STAGE_TEXT } from './constants/roadmap';

/** A missing or unknown scope counts as one guide: the usual flow, which always works. */
export const isProject = (data: Pick<Questions, 'scope'> | null | undefined) => data?.scope === 'project';

const cleanText = (value: unknown) => (typeof value === 'string' ? value.trim().slice(0, MAX_STAGE_TEXT) : '');

/** The stage a client asks a guide for, checked: a broken one is ignored and an ordinary guide is written. */
export function readStep(raw: unknown): RoadmapStep | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const value = raw as Record<string, unknown>;

  const stages = Array.isArray(value.stages)
    ? value.stages.map(cleanText).filter(Boolean).slice(0, ROADMAP_MAX_STAGES)
    : [];
  const n = typeof value.n === 'number' && Number.isInteger(value.n) ? value.n : 0;
  const title = cleanText(value.title);
  if (!title || n < 1 || n > stages.length) return undefined;

  return { n, title, goal: cleanText(value.goal), stages, parentId: cleanText(value.parentId) };
}

/** A stage opened before is opened again as it was, instead of being written (and paid for) again. */
export const findStageGuide = (guides: SavedGuide[], parentId: string, n: number) =>
  guides.find((guide) => guide.step?.parentId === parentId && guide.step.n === n);
