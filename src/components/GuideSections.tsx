'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Block } from '@/lib/schema';
import { BlockView } from './blocks';
import { Icon } from './Icon';

export type GuideLayout = 'tabs' | 'cards' | 'toc';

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

const KIND: Partial<Record<Block['type'], string>> = {
  callout: 'key point',
  steps: 'steps',
  checklist: 'checklist',
  table: 'table',
  chart: 'chart',
  diagram: 'diagram',
  loan: 'calculator',
};

/** One line under a collapsed section title: what is inside, so the person knows what opening it gives. */
function summary(s: Section) {
  const kinds = [...new Set(s.blocks.map((b) => KIND[b.type]).filter(Boolean))];
  return kinds.length ? kinds.join(' · ') : 'text';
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
  layout,
  writing,
  end,
}: {
  body: Block[];
  layout: GuideLayout;
  /** Still streaming: the last section is growing. */
  writing: boolean;
  /** Panels after the guide (follow-up offer, fit check). */
  end: ReactNode;
}) {
  const sections = splitSections(body);
  const skel = writing && <div className="m-skel blk" style={{ height: 96 }} aria-hidden="true" />;
  if (layout === 'tabs') return <Tabs sections={sections} skel={skel} end={end} />;
  if (layout === 'cards') return <Cards sections={sections} skel={skel} end={end} />;
  return <Toc sections={sections} skel={skel} end={end} />;
}

/* A: one section at a time, sticky tab row, "Next" at the bottom. */
function Tabs({ sections, skel, end }: { sections: Section[]; skel: ReactNode; end: ReactNode }) {
  const [cur, setCur] = useState(0);
  const i = Math.min(cur, Math.max(sections.length - 1, 0));
  const s = sections[i];
  const go = (n: number) => {
    setCur(n);
    document.querySelector('.g-tabs')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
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
        {s && <h2 className="sec-h">{s.title}</h2>}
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

/* B: every section is a glass card that opens and closes; the first is open. */
function Cards({ sections, skel, end }: { sections: Section[]; skel: ReactNode; end: ReactNode }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const toggle = (n: number) =>
    setOpen((o) => {
      const next = new Set(o);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });
  return (
    <>
      <article className="g-body g-cards">
        {sections.map((s, n) => {
          const isOpen = open.has(n);
          return (
            <section key={n} className={`panel g-card${isOpen ? ' open' : ''}`}>
              <button className="g-card-head" aria-expanded={isOpen} onClick={() => toggle(n)}>
                <span className="g-num">{n + 1}</span>
                <span className="g-card-title">
                  <b>{s.title}</b>
                  <span className="cap">{summary(s)}</span>
                </span>
                <Icon name="caret-down-bold" size={20} />
              </button>
              {isOpen && (
                <div className="g-card-body">
                  <Blocks blocks={s.blocks} />
                  {n === sections.length - 1 && skel}
                </div>
              )}
            </section>
          );
        })}
      </article>
      {end}
    </>
  );
}

/* C: the whole guide on one page, split into cards, with a sticky chip row that follows the reading position. */
function Toc({ sections, skel, end }: { sections: Section[]; skel: ReactNode; end: ReactNode }) {
  const [cur, setCur] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const row = useRef<HTMLElement>(null);
  useEffect(() => {
    const on = () => {
      let n = 0;
      refs.current.forEach((el, k) => {
        if (el && el.getBoundingClientRect().top < 140) n = k;
      });
      setCur(n);
    };
    addEventListener('scroll', on, { passive: true });
    on();
    return () => removeEventListener('scroll', on);
  }, [sections.length]);
  useEffect(() => {
    row.current?.children[cur]?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [cur]);
  return (
    <>
      <nav className="g-tabs" ref={row} aria-label="Guide sections">
        {sections.map((s, n) => (
          <button
            key={n}
            className="g-tab"
            aria-current={n === cur ? 'true' : undefined}
            onClick={() => refs.current[n]?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          >
            <span className="g-num">{n + 1}</span>
            {s.title}
          </button>
        ))}
      </nav>
      <article className="g-body g-cards">
        {sections.map((s, n) => (
          <section
            key={n}
            className="panel g-card open"
            ref={(el) => {
              refs.current[n] = el;
            }}
          >
            <h2 className="sec-h">
              <span className="g-num">{n + 1}</span>
              {s.title}
            </h2>
            <Blocks blocks={s.blocks} />
            {n === sections.length - 1 && skel}
          </section>
        ))}
      </article>
      {end}
    </>
  );
}
