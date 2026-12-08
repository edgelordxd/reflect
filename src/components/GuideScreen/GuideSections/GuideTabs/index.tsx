'use client';
import { Icon } from '../../../Icon';
import { SectionBlocks } from '../SectionBlocks';
import type { GuideTabsProps } from './types';
import { useLogic } from './useLogic';

/* One section at a time: sticky tab row, "Next" at the bottom, end panels on the last tab. */
export function GuideTabs(props: GuideTabsProps) {
  const { sections, tail, end, live } = props;
  const { strings, arrived, tabRow, openTab, section, nextSection, isLastTab, goToTab } = useLogic(props);

  return (
    <>
      <nav ref={tabRow} className="g-tabs" role="tablist" aria-label={strings.guideSections}>
        {sections.map((tabSection, tabIndex) => (
          <button
            key={tabIndex}
            role="tab"
            aria-selected={tabIndex === openTab}
            className="g-tab"
            onClick={() => goToTab(tabIndex)}
          >
            <span className="g-num">{tabIndex + 1}</span>
            {tabSection.tab}
          </button>
        ))}

        {/* More sections are still being written. */}
        {live && (
          <span className="g-tab-wait" aria-hidden="true">
            <span className="breath" />
          </span>
        )}
      </nav>

      <article className="g-body" role="tabpanel" key={openTab}>
        {section && <h2 className="sec-h rb">{section.title}</h2>}
        {section && <SectionBlocks blocks={section.blocks} live={live} arrived={arrived} />}

        {isLastTab && tail}

        {!isLastTab && nextSection && (
          <button className="btn sec has-ic next-sec" onClick={() => goToTab(openTab + 1)}>
            {strings.next(nextSection.tab)} <Icon name="arrow-right-bold" />
          </button>
        )}
      </article>

      {isLastTab && end}
    </>
  );
}
