'use client';
import { createContext } from 'react';

/** What a roadmap block inside the guide can do: open a stage's own guide, and which stages already have one. */
export type RoadmapActions = {
  /** Opens the guide for stage `index` (from 0). */
  onOpen: (index: number) => void;
  /** Stages (from 0) whose guide was already written: they open again as they were. */
  written: number[];
};

/** Null outside a guide screen (design system previews): the stages show without buttons. */
export const RoadmapContext = createContext<RoadmapActions | null>(null);
