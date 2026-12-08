import { describe, expect, it } from 'vitest';
import { cleanSources, isOfficial, needsSources } from './sources';

describe('needsSources', () => {
  it('asks for sources after writing only for guides with a key number', () => {
    expect(needsSources([{ type: 'stat', title: 'Tax', value: '4 496 UAH', caption: '', rows: [] }])).toBe(true);
    expect(needsSources([{ type: 'text', md: 'hi' }])).toBe(false);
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

describe('official sites first', () => {
  it('puts government pages above the rest and keeps the search order otherwise', () => {
    const sources = cleanSources([
      { url: 'https://sendpulse.ua/a', title: 'Blog' },
      { url: 'https://liniya.info/b', title: 'News' },
      { url: 'https://tax.gov.ua/c', title: 'Tax' },
      { url: 'https://podatki.gov.pl/d', title: 'Podatki' },
    ]);
    expect(sources.map((source) => source.domain)).toEqual(['tax.gov.ua', 'podatki.gov.pl', 'sendpulse.ua']);
  });
  it('knows official domains', () => {
    expect(isOfficial('diia.gov.ua')).toBe(true);
    expect(isOfficial('gov.uk')).toBe(true);
    expect(isOfficial('nhs.uk')).toBe(true);
    expect(isOfficial('governance.com')).toBe(false);
    expect(isOfficial('smartrentier.com')).toBe(false);
  });
});
