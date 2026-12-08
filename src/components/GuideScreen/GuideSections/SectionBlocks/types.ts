import type { ArrivalState, NumberedBlock } from '../types';

export type SectionBlocksProps = {
  blocks: NumberedBlock[];
  /** The guide is still being written, so each new block unrolls from top to bottom as it arrives. */
  live: boolean;
  /** How each block entered, kept across tab changes (block index → state). */
  arrived: Map<number, ArrivalState>;
};
