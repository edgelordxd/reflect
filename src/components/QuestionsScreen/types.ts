import type { Questions } from '@/lib/schema';
import type { Tint } from '@/lib/tint';
import type { Answer } from '@/types/guide';

export type QuestionsScreenProps = {
  request: string;
  /** This flow's colour order: question i floods the background with tints[i]. */
  tints: Tint[];
  /** The follow-up round after a first guide: its answers are kept apart from the first round's. */
  deeper?: boolean;
  data: Questions | null;
  /** More questions are still on their way: answering the last one shown waits for the next. */
  loading?: boolean;
  error?: string;
  onRetry: () => void;
  onBack: () => void;
  onDone: (answers: Answer[]) => void;
  /** "Yes, right now" to the app's safety question: stop asking and write the emergency guide. */
  onUrgent: (answers: Answer[]) => void;
};

/** Answers in progress, kept for a reload (src/lib/session.ts). */
export type KeptAnswers = { request: string; deeper: boolean; i: number; answers: Answer[] };
