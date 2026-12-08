import { describe, expect, it } from 'vitest';
import { searchQuery } from './search';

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
