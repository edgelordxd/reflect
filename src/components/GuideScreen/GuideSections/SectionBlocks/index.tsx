'use client';
import { BlockView } from '../../../blocks';
import type { SectionBlocksProps } from './types';

/** The blocks of one section, each with its entrance animation. */
export function SectionBlocks({ blocks, live, arrived }: SectionBlocksProps) {
  // A block keeps the animation it first got: swapping classes when writing ends would replay an entrance.
  if (live) for (const { index } of blocks) if (!arrived.has(index)) arrived.set(index, 'reveal');

  return blocks.map(({ block, index }) => {
    const state = arrived.get(index);
    const animationClass = state === 'reveal' ? ' reveal' : state === 'shown' ? '' : ' m-enter';

    return (
      <div
        key={index}
        className={`blk${animationClass}`}
        // The reveal mask is dropped once it has run: a masked block would flatten the glass blur inside it.
        onAnimationEnd={(event) => {
          if (event.animationName !== 'reveal') return;
          arrived.set(index, 'shown');
          event.currentTarget.classList.remove('reveal');
        }}
      >
        <BlockView block={block} />
      </div>
    );
  });
}
