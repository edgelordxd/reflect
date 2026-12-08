import { describe, expect, it } from 'vitest';
import { BlockSchema } from './schema';

describe('stat block rows', () => {
  it('drops rows without a label or a value and keeps the rest', () => {
    const block = BlockSchema.parse({
      type: 'stat',
      title: 'Tax',
      value: '5%',
      rows: [
        { label: 'Single tax', value: '' },
        { label: 'Military levy' },
        { label: 'ESV', value: ' fixed amount, check on the site ' },
      ],
    });
    expect(block.type === 'stat' && block.rows).toEqual([{ label: 'ESV', value: 'fixed amount, check on the site' }]);
  });
});
