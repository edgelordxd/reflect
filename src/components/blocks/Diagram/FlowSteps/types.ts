import type { BlockOf } from '@/lib/schema';

export type FlowStepsProps = {
  block: BlockOf<'diagram'>;
  /** The step labels, in order. */
  chain: string[];
};
