/* Sources under a guide: only pages a web search really returned, never links the model writes from memory (those
   are often made up). This file decides which guides get them and cleans what the search gave back. */
import type { Block } from './schema';
import type { Source } from '@/types/guide';
import { MAX_SOURCE_TITLE, MAX_SOURCES } from './constants/sources';

/** A guide with a key number gets sources after it is written (specialist guides are searched before, on the server):
 *  a figure a reader should be able to check. */
export const needsSources = (blocks: Block[]) => blocks.some((block) => block.type === 'stat');

/** https pages only, one per site, at most MAX_SOURCES, with a readable title. */
export function cleanSources(raw: { url?: unknown; title?: unknown }[]): Source[] {
  const seen = new Set<string>();
  const sources: Source[] = [];

  for (const item of raw) {
    if (typeof item.url !== 'string') continue;

    let url: URL;
    try {
      url = new URL(item.url);
    } catch {
      continue; // not a URL at all: nothing to show or log
    }
    if (url.protocol !== 'https:') continue;

    const domain = url.hostname.replace(/^www\./, '');
    if (seen.has(domain)) continue;
    seen.add(domain);

    url.searchParams.delete('utm_source'); // search engines tag links; the page is the same without it
    const title = typeof item.title === 'string' && item.title.trim() ? item.title.trim() : domain;
    sources.push({ url: url.toString(), title: title.slice(0, MAX_SOURCE_TITLE), domain });
    if (sources.length === MAX_SOURCES) break;
  }

  return sources;
}
