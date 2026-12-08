import { Md } from '../Md';
import type { TextBlockProps } from './types';

/** A paragraph or a few, with bold, italic and short lists. */
export function TextBlock({ block }: TextBlockProps) {
  return (
    <div className="prose rb-kids">
      <Md text={block.md} />
    </div>
  );
}
