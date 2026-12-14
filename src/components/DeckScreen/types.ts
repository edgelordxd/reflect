import type { IconName } from '@/components/Icon';

/** A point on a slide: a short bold head and one line under it. */
export type DeckPoint = { head: string; text?: string };

/** One slide of the presentation. Each kind has its own layout in Slide/index.tsx. */
export type DeckSlide =
  | { kind: 'title'; title: string; tagline: string; byline: string }
  | { kind: 'flow'; eyebrow: string; title: string; steps: { icon: IconName; head: string; text: string }[] }
  | { kind: 'statement'; eyebrow: string; title: string; text?: string; source?: { label: string; href: string } }
  | { kind: 'points'; eyebrow: string; title: string; points: DeckPoint[]; numbered?: boolean }
  | {
      kind: 'compare';
      eyebrow: string;
      title: string;
      groups: { tone: 'win' | 'even' | 'lose'; label: string; points: string[] }[];
    }
  | { kind: 'split'; eyebrow: string; title: string; columns: { label: string; points: string[] }[] }
  | {
      kind: 'scores';
      eyebrow: string;
      title: string;
      runs: { label: string; value: string }[];
      scores: { label: string; value: number }[];
      text: string;
    }
  | { kind: 'links'; title: string; text: string; links: { label: string; href: string }[] };
