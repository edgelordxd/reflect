import type { BlockOf } from '@/lib/schema';

export type GuideHeaderProps = {
  /** The guide's title line, once the model has written it. */
  meta?: BlockOf<'meta'>;
  /** The guide is still being written. */
  writing: boolean;
  request: string;
};
