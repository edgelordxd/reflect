import { describe, expect, it } from 'vitest';
import { applyRails, expertNote } from './rails';
import { DICT } from './i18n';
import type { Block } from './schema';

const s = DICT.en;
const meta: Block = { type: 'meta', title: 'T', subtitle: 'S', forYou: [], minutes: 2, sections: ['A'] };
const heading: Block = { type: 'heading', text: 'A' };
const steps: Block = { type: 'steps', title: 'Now', items: [{ title: 'Press', md: 'Press hard.' }] };
const call: Block = { type: 'checklist', title: 'Call if', for: 'call', items: [{ label: 'Spurting' }] };
const ask: Block = { type: 'checklist', title: 'Ask', for: 'specialist', items: [{ label: 'Options?' }] };

describe('output rails', () => {
  it('leaves a complete urgent guide as it is', () => {
    const r = applyRails([meta, heading, steps, call], { urgent: true }, s);
    expect(r.added).toEqual([]);
  });

  it('urgent: adds steps before the first section and a call checklist at the end', () => {
    const r = applyRails([meta, heading], { urgent: true, firstActions: 'Press on it.' }, s);
    expect(r.added).toEqual(['steps', 'call']);
    expect(r.blocks[1]?.type).toBe('steps');
    expect(JSON.stringify(r.blocks[1])).toContain('Press on it.');
    expect(r.blocks.at(-1)).toMatchObject({ type: 'checklist', for: 'call' });
  });

  it('expert: adds the specialist questions, keeps the note once', () => {
    const r = applyRails([expertNote(s), meta, heading], { expert: true }, s);
    expect(r.added).toEqual(['specialist']);
    expect(r.blocks.filter((b) => b.type === 'callout')).toHaveLength(1);
    expect(r.blocks.at(-1)).toMatchObject({ type: 'checklist', for: 'specialist' });
  });

  it('expert: adds the note if it went missing, and nothing when complete', () => {
    expect(applyRails([meta, ask], { expert: true }, s).added).toEqual(['note']);
    expect(applyRails([expertNote(s), meta, ask], { expert: true }, s).added).toEqual([]);
  });

  it('no mode, no rails', () => {
    expect(applyRails([meta, heading], {}, s).added).toEqual([]);
  });
});
