'use client';
import { useState, type ReactNode } from 'react';
import type { Block } from '@/lib/schema';
import { BlockView } from './blocks';
import { Icon } from './Icon';

/** title: the full section name, shown above its text; tab: one or two words for the tab row. */
type Section = { title: string; tab: string; blocks: { b: Block; index: number }[] };

/** Older guides and odd model output have no short tab label: take the first two words. */
const shortLabel = (title: string) => title.split(/\s+/).slice(0, 2).join(' ');

/** Splits the guide at its headings. Blocks before the first heading join the first section. */
export function splitSections(body: Block[]): Section[] {
  const out: Section[] = [];
  body.forEach((b, index) => {
    if (b.type === 'heading') out.push({ title: b.text, tab: b.tab?.trim() || shortLabel(b.text), blocks: [] });
    else if (out.length) out[out.length - 1]!.blocks.push({ b, index });
    else out.push({ title: 'Overview', tab: 'Overview', blocks: [{ b, index }] });
  });
  return out;
}

function Blocks({ blocks }: { blocks: Section['blocks'] }) {
  return blocks.map(({ b, index }) => (
    <div key={index} className="blk m-enter">
      <BlockView b={b} index={index} />
    </div>
  ));
}

/** Placeholder for the block being written: a glass card with soft lines, like the blocks it stands in for. */
export function SkelCard() {
  return (
    <div className="skel-card blk" aria-hidden="true">
      <i style={{ width: '45%' }} />
      <i style={{ width: '92%' }} />
      <i style={{ width: '78%' }} />
    </div>
  );
}

export function GuideSections({
  body,
  writing,
  end,
}: {
  body: Block[];
  /** Still streaming: the last section is growing. */
  writing: boolean;
  /** Panels after the guide (follow-up offer, fit check). */
  end: ReactNode;
}) {
  const sections = splitSections(body);
  const skel = writing && <SkelCard />;
  if (!sections.length) return null;
  return <Tabs sections={sections} skel={skel} end={end} />;
}

/* One section at a time (user's pick 2026-12-07): sticky tab row, "Next" at the bottom, end panels on the last tab. */
function Tabs({ sections, skel, end }: { sections: Section[]; skel: ReactNode; end: ReactNode }) {
  const [cur, setCur] = useState(0);
  const i = Math.min(cur, Math.max(sections.length - 1, 0));
  const s = sections[i];
  const go = (n: number) => {
    setCur(n);
    document
      .querySelector('.g-tabs')
      ?.children[n]?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    // The new section starts at its heading: scroll back up only if the reader has moved past it.
    const panel = document.querySelector('.g-body[role="tabpanel"]');
    if (panel && panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  const last = i === sections.length - 1;
  return (
    <>
      <nav className="g-tabs" role="tablist" aria-label="Guide sections">
        {sections.map((x, n) => (
          <button key={n} role="tab" aria-selected={n === i} className="g-tab" onClick={() => go(n)}>
            <span className="g-num">{n + 1}</span>
            {x.tab}
          </button>
        ))}
      </nav>
      <article className="g-body" role="tabpanel" key={i}>
        {s && <h2 className="sec-h rb">{s.title}</h2>}
        {s && <Blocks blocks={s.blocks} />}
        {last && skel}
        {!last && sections[i + 1] && (
          <button className="btn sec has-ic next-sec" onClick={() => go(i + 1)}>
            Next: {sections[i + 1]!.tab} <Icon name="arrow-right-bold" />
          </button>
        )}
      </article>
      {last && end}
    </>
  );
}
