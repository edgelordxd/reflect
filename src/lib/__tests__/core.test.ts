import { describe, expect, it } from 'vitest';
import { createBlockParser } from '../jsonl';
import type { Block } from '../schema';

describe('block parser', () => {
  it('keeps valid blocks across chunk borders and skips broken lines', () => {
    const got: Block[] = [];
    const skipped: string[] = [];
    const parser = createBlockParser(
      (block) => got.push(block),
      (_, why) => skipped.push(why),
    );
    const text =
      '```json\n{"type":"heading","text":"A"}\n{"type":"text","md": broken}\nSure, here it is\n{"type":"text","md":"ok"},\n{"type":"chart","title":"x"}\n{"type":"heading","text":"B"}';
    for (let start = 0; start < text.length; start += 7) parser.push(text.slice(start, start + 7));
    parser.end();
    expect(got.map((block) => block.type)).toEqual(['heading', 'text', 'heading']);
    expect(skipped).toHaveLength(3);
  });

  it('keeps a meta line with extra items or an odd reading time (a lost meta leaves a guide without a title)', () => {
    const got: Block[] = [];
    const parser = createBlockParser((block) => got.push(block));
    parser.push(
      '{"type":"meta","title":"Brushing","forYou":["a","b","c","d","e"],"minutes":7.6,"sections":["1","2","3","4","5","6","7","8","9"]}',
    );
    parser.end();
    expect(got[0]).toEqual({
      type: 'meta',
      title: 'Brushing',
      subtitle: '',
      forYou: ['a', 'b', 'c', 'd'],
      minutes: 8,
      sections: ['1', '2', '3', '4', '5', '6', '7', '8'],
    });
  });

  it('keeps a steps block whose step has 0 minutes (no time given)', () => {
    const got: Block[] = [];
    const parser = createBlockParser((block) => got.push(block));
    parser.push('{"type":"steps","title":"Plan","items":[{"title":"Pay debt","md":"First.","minutes":0}]}');
    parser.end();
    expect(got).toHaveLength(1);
  });
});
