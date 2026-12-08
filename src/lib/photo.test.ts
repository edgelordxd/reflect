import { describe, expect, it } from 'vitest';
import { fromCommons, fromOpenverse, queryStems, rank, type Candidate } from './photo';

const cand = (text: string, w = 1024, h = 683): Candidate => ({
  src: `https://x/${text}.jpg`,
  width: w,
  height: h,
  credit: 'A',
  license: 'CC BY 2.0',
  link: 'https://x',
  text,
});

describe('queryStems', () => {
  it('drops short and stop words and cuts to a stem', () => {
    expect(queryStems('The proofing basket for bread')).toEqual(['proof', 'baske', 'bread']);
  });
});

describe('rank', () => {
  it('keeps only photos that name what was asked', () => {
    const got = rank([cand('Team Lotus Duxford'), cand('Car jack, 4-way lug wrench and tires')], 'lug wrench');
    expect(got.map((candidate) => candidate.text)).toEqual(['Car jack, 4-way lug wrench and tires']);
  });
  it('needs half the words of a longer query and puts better matches first', () => {
    const got = rank(
      [cand('car wheel on a road'), cand('jack lifting a car wheel'), cand('wheel')],
      'car jack lifting wheel',
    );
    expect(got.map((candidate) => candidate.text)).toEqual(['jack lifting a car wheel', 'car wheel on a road']);
  });
  it('drops thin strips and tiny files', () => {
    expect(rank([cand('lug wrench', 2000, 400), cand('lug wrench', 300, 200)], 'lug wrench')).toEqual([]);
  });
  it('finds nothing for a query without meaningful words', () => {
    expect(rank([cand('a of')], 'a of')).toEqual([]);
  });
});

describe('source mapping', () => {
  it('reads an Openverse result and swaps a huge original for the thumbnail', () => {
    const candidate = fromOpenverse({
      url: 'https://up/big.jpg',
      thumbnail: 'https://api/thumb/',
      width: 3000,
      height: 2000,
      title: 'Sourdough starter',
      creator: 'Ann',
      license: 'by-sa',
      license_version: '4.0',
      foreign_landing_url: 'https://land',
      tags: [{ name: 'bread' }],
    });
    expect(candidate).toMatchObject({ src: 'https://api/thumb/', license: 'CC BY-SA 4.0', credit: 'Ann' });
    expect(candidate?.text).toContain('bread');
    expect(fromOpenverse({ url: 'https://u', width: 10 })).toBeNull();
  });
  it('reads a Commons page and strips HTML from the author', () => {
    const candidate = fromCommons({
      title: 'File:Tire iron.jpg',
      imageinfo: [
        {
          thumburl: 'https://t/800px.jpg',
          thumbwidth: 800,
          thumbheight: 600,
          descriptionurl: 'https://commons/File:Tire_iron.jpg',
          extmetadata: { Artist: { value: '<a href="x">Bob</a>' }, LicenseShortName: { value: 'CC BY 2.0' } },
        },
      ],
    });
    expect(candidate).toMatchObject({ credit: 'Bob', license: 'CC BY 2.0', text: 'Tire iron.jpg ' });
  });
});
