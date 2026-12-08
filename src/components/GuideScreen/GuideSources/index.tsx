'use client';
import { useStrings } from '@/lib/i18n';
import type { GuideSourcesProps } from './types';

/** The pages a web search found for the guide's facts: site and title, each opens in a new tab. */
export function GuideSources({ sources }: GuideSourcesProps) {
  const strings = useStrings();
  if (!sources.length) return null;

  return (
    <section className="sources m-fade" aria-label={strings.sources}>
      <p className="cap sources-head">{strings.sources}</p>
      <ul className="sources-list">
        {sources.map((source) => (
          <li key={source.url}>
            <a className="source" href={source.url} target="_blank" rel="noopener noreferrer">
              <span className="source-domain">{source.domain}</span>
              <span className="source-title">{source.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
