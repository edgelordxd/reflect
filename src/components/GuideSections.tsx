'use client';
import { useState, type ReactNode } from 'react';
import type { Block } from '@/lib/schema';
import { BlockView } from './blocks';
import { Icon } from './Icon';
import { t, useT } from '@/lib/i18n';

/** title: the full section name, shown above its text; tab: one or two words for the tab row. */
type Section = { title: string; tab: string; blocks: { b: Block; index: number }[] };

/** Older guides and odd model output have no short tab label: take the first two words. */
const shortLabel = (title: string) => title.split(/\s+/).slice(0, 2).join(' ');

/** Safety warnings open as a popup over the guide (user 2026-12-08): they belong to no tab. */
const isSafety = (b: Block) => b.type === 'callout' && b.tone === 'safety';

/** Splits the guide at its headings. Blocks before the first heading join the first section. Safety callouts are
 * left out: they would otherwise make an "Overview" tab that is empty once the popup is closed. */
export function splitSections(body: Block[]): Section[] {
  const out: Section[] = [];
  body.forEach((b, index) => {
    if (isSafety(b)) return;
    if (b.type === 'heading') out.push({ title: b.text, tab: b.tab?.trim() || shortLabel(b.text), blocks: [] });
    else if (out.length) out[out.length - 1]!.blocks.push({ b, index });
    else out.push({ title: t().overview, tab: t().overview, blocks: [{ b, index }] });
  });
  return out;
}

/** live: the guide is still being written, so each new block unrolls from top to bottom as it arrives. */
function Blocks({
  blocks,
  live,
  arrived,
}: {
  blocks: Section['blocks'];
  live: boolean;
  arrived: Map<number, 'reveal' | 'shown'>;
}) {
  // A block keeps the animation it first got: swapping classes when writing ends would replay an entrance.
  if (live) for (const { index } of blocks) if (!arrived.has(index)) arrived.set(index, 'reveal');
  return blocks.map(({ b, index }) => {
    const state = arrived.get(index);
    return (
      <div
        key={index}
        className={`blk${state === 'reveal' ? ' reveal' : state === 'shown' ? '' : ' m-enter'}`}
        // The reveal mask is dropped once it has run: a masked block would flatten the glass blur inside it.
        onAnimationEnd={(e) => {
          if (e.animationName !== 'reveal') return;
          arrived.set(index, 'shown');
          e.currentTarget.classList.remove('reveal');
        }}
      >
        <BlockView b={b} index={index} />
      </div>
    );
  });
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
  onTab,
}: {
  body: Block[];
  /** Called with the open tab's number (the guide's title shows on the first tab only). */
  onTab?: (n: number) => void;
  /** Still streaming: the last section is growing. */
  writing: boolean;
  /** Panels after the guide (follow-up offer, fit check). */
  end: ReactNode;
}) {
  useT(); // re-render on a language change: splitSections names the first section
  const sections = splitSections(body);
  const skel = writing && <SkelCard />;
  const safety = body.flatMap((b, index) => (isSafety(b) ? [<BlockView key={index} b={b} index={index} />] : []));
  return (
    <>
      {safety}
      {sections.length ? (
        <Tabs sections={sections} skel={skel} end={end} live={writing} onTab={onTab} />
      ) : writing ? (
        <TabsLoading />
      ) : null}
    </>
  );
}

/** The tab row before any tab has arrived: three soft pills with a running sheen (design system: GuideTabs). */
function TabsLoading() {
  return (
    <nav className="g-tabs" aria-hidden="true">
      <i className="g-tab-skel" />
      <i className="g-tab-skel" />
      <i className="g-tab-skel" />
    </nav>
  );
}

/* One section at a time (user's pick 2026-12-07): sticky tab row, "Next" at the bottom, end panels on the last tab. */
function Tabs({
  sections,
  skel,
  end,
  live,
  onTab,
}: {
  sections: Section[];
  skel: ReactNode;
  end: ReactNode;
  live: boolean;
  onTab?: (n: number) => void;
}) {
  const tr = useT();
  const [cur, setCur] = useState(0);
  const [arrived] = useState(() => new Map<number, 'reveal' | 'shown'>());
  const i = Math.min(cur, Math.max(sections.length - 1, 0));
  const s = sections[i];
  const go = (n: number) => {
    setCur(n);
    onTab?.(n);
    document
      .querySelector('.g-tabs')
      ?.children[n]?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    // Every tab change starts the new section from the very top of the screen.
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
  };
  const last = i === sections.length - 1;
  return (
    <>
      <nav className="g-tabs" role="tablist" aria-label={tr.guideSections}>
        {sections.map((x, n) => (
          <button key={n} role="tab" aria-selected={n === i} className="g-tab" onClick={() => go(n)}>
            <span className="g-num">{n + 1}</span>
            {x.tab}
          </button>
        ))}
        {/* more sections are still being written */}
        {live && <i className="g-tab-skel" aria-hidden="true" />}
      </nav>
      <article className="g-body" role="tabpanel" key={i}>
        {s && <h2 className="sec-h rb">{s.title}</h2>}
        {s && <Blocks blocks={s.blocks} live={live} arrived={arrived} />}
        {last && skel}
        {!last && sections[i + 1] && (
          <button className="btn sec has-ic next-sec" onClick={() => go(i + 1)}>
            {tr.next(sections[i + 1]!.tab)} <Icon name="arrow-right-bold" />
          </button>
        )}
      </article>
      {last && end}
    </>
  );
}
