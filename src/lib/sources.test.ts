import { describe, expect, it } from 'vitest';
import { cleanSources, needsSources } from './sources';

describe('needsSources', () => {
  it('asks for sources for specialist topics and guides with a key number', () => {
    expect(needsSources([], true)).toBe(true);
    expect(needsSources([{ type: 'stat', title: 'Tax', value: '4 496 UAH', caption: '', rows: [] }], false)).toBe(true);
    expect(needsSources([{ type: 'text', md: 'hi' }], false)).toBe(false);
  });
});

describe('cleanSources', () => {
  it('keeps https pages, one per site, at most three, without tracking tags', () => {
    const sources = cleanSources([
      { url: 'https://www.tax.gov.ua/page?utm_source=x', title: 'Tax service' },
      { url: 'https://tax.gov.ua/other', title: 'Same site' },
      { url: 'http://insecure.example', title: 'No' },
      { url: 'not a url' },
      { url: 'https://diia.gov.ua/services', title: ' ' },
      { url: 'https://a.example' },
      { url: 'https://b.example' },
    ]);
    expect(sources).toEqual([
      { url: 'https://www.tax.gov.ua/page', title: 'Tax service', domain: 'tax.gov.ua' },
      { url: 'https://diia.gov.ua/services', title: 'diia.gov.ua', domain: 'diia.gov.ua' },
      { url: 'https://a.example/', title: 'a.example', domain: 'a.example' },
    ]);
  });
});
