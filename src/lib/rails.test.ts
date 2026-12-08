import { describe, expect, it } from 'vitest';
import { applyRails, expertNote } from './rails';
import { DICT } from './i18n';
import type { Block } from './schema';

const strings = DICT.en;
const meta: Block = { type: 'meta', title: 'T', subtitle: 'S', forYou: [], minutes: 2, sections: ['A'] };
const heading: Block = { type: 'heading', text: 'A' };
const steps: Block = { type: 'steps', title: 'Now', items: [{ title: 'Press', md: 'Press hard.' }] };
const call: Block = { type: 'checklist', title: 'Call if', for: 'call', items: [{ label: 'Spurting' }] };
const ask: Block = { type: 'checklist', title: 'Ask', for: 'specialist', items: [{ label: 'Options?' }] };

describe('output rails', () => {
  it('leaves a complete urgent guide as it is', () => {
    const railed = applyRails([meta, heading, steps, call], { urgent: true }, strings);
    expect(railed.added).toEqual([]);
  });

  it('urgent: adds steps before the first section and a call checklist at the end', () => {
    const railed = applyRails([meta, heading], { urgent: true, firstActions: 'Press on it.' }, strings);
    expect(railed.added).toEqual(['steps', 'call']);
    expect(railed.blocks[1]?.type).toBe('steps');
    expect(JSON.stringify(railed.blocks[1])).toContain('Press on it.');
    expect(railed.blocks.at(-1)).toMatchObject({ type: 'checklist', for: 'call' });
  });

  it('expert: adds the specialist questions, keeps the note once', () => {
    const railed = applyRails([expertNote(strings), meta, heading], { expert: true }, strings);
    expect(railed.added).toEqual(['specialist']);
    expect(railed.blocks.filter((block) => block.type === 'callout')).toHaveLength(1);
    expect(railed.blocks.at(-1)).toMatchObject({ type: 'checklist', for: 'specialist' });
  });

  it('expert: adds the note if it went missing, and nothing when complete', () => {
    expect(applyRails([meta, ask], { expert: true }, strings).added).toEqual(['note']);
    expect(applyRails([expertNote(strings), meta, ask], { expert: true }, strings).added).toEqual([]);
  });

  it('no mode, no rails', () => {
    expect(applyRails([meta, heading], {}, strings).added).toEqual([]);
  });
});
