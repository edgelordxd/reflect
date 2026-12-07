'use client';
import { useState, type ReactNode } from 'react';
import type { Block } from '@/lib/schema';
import { BlockView } from './blocks';
import { Icon } from './Icon';

type Section = { title: string; blocks: Block[] };

/** Splits the guide at its headings. Blocks before the first heading join the first section. */
export function splitSections(body: Block[]): Section[] {
  const out: Section[] = [];
  for (const b of body) {
    if (b.type === 'heading') out.push({ title: b.text, blocks: [] });
    else if (out.length) out[out.length - 1]!.blocks.push(b);
    else out.push({ title: 'Overview', blocks: [b] });
  }
  return out;
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => (
    <div key={i} className="blk m-enter">
      <BlockView b={b} />
    </div>
  ));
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
  const skel = writing && <div className="m-skel blk" style={{ height: 96 }} aria-hidden="true" />;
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
            {x.title}
          </button>
        ))}
      </nav>
      <article className="g-body" role="tabpanel" key={i}>
        {s && <h2 className="sec-h rb">{s.title}</h2>}
        {s && <Blocks blocks={s.blocks} />}
        {last && skel}
        {!last && sections[i + 1] && (
          <button className="btn sec has-ic next-sec" onClick={() => go(i + 1)}>
            Next: {sections[i + 1]!.title} <Icon name="arrow-right-bold" />
          </button>
        )}
      </article>
      {last && end}
    </>
  );
}
