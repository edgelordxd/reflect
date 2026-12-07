import { describe, expect, it } from 'vitest';
import { linearChain } from './flow';

describe('linearChain', () => {
  it('reads a straight chain in order', () => {
    expect(linearChain('flowchart TD\n  A[Cut] --> B[Pin]\n  B --> C[Sew]')).toEqual(['Cut', 'Pin', 'Sew']);
    expect(linearChain('flowchart LR; A[One] --> B[Two] --> C[Three]')).toEqual(['One', 'Two', 'Three']);
  });
  it('keeps real diagrams for branches and decisions', () => {
    expect(linearChain('flowchart TD\n A[Start] --> B{Flat?}\n B -->|yes| C[Fix]')).toBeNull();
    expect(linearChain('flowchart TD\n A[Start] --> B[x]\n A --> C[y]')).toBeNull();
    expect(linearChain('flowchart TD\n A[x] --> C[z]\n B[y] --> C')).toBeNull();
    expect(linearChain('sequenceDiagram\n A->>B: hi')).toBeNull();
  });
});
