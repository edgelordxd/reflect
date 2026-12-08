import { describe, expect, it } from 'vitest';
import { keepsSource, searchQuery } from './search';

describe('searchQuery', () => {
  it('is one line with the request, the answers, the place and the year', () => {
    const query = searchQuery(
      'Як оформити ФОП',
      [
        { question: 'Група?', answer: '3 група, IT' },
        { question: 'Skip', answer: ' ' },
      ],
      { place: 'Kyiv' },
      2026,
    );
    expect(query).toBe('Як оформити ФОП; 3 група, IT; Kyiv; 2026');
  });
});

describe('keepsSource', () => {
  it('drops pages that are gone or broken, keeps the rest', () => {
    expect(keepsSource(200)).toBe(true);
    expect(keepsSource(403)).toBe(true);
    expect(keepsSource('no answer')).toBe(true);
    expect(keepsSource(404)).toBe(false);
    expect(keepsSource(410)).toBe(false);
    expect(keepsSource(500)).toBe(false);
  });
});
