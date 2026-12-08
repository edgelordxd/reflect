import type { Block } from '@/lib/schema';
import { Callout, Checklist, Steps, Table, TextBlock } from './Simple';
import { Chart } from './Chart';
import { Diagram } from './Diagram';
import { Loan } from './Loan';
import { Photo } from './Photo';

/** The model decides which block fits; this switch decides how each one is drawn. */
export function BlockView({ b }: { b: Block }) {
  switch (b.type) {
    case 'heading':
      return <h2 className="sec-h">{b.text}</h2>;
    case 'text':
      return <TextBlock b={b} />;
    case 'callout':
      return <Callout b={b} />;
    case 'checklist':
      return <Checklist b={b} />;
    case 'steps':
      return <Steps b={b} />;
    case 'table':
      return <Table b={b} />;
    case 'chart':
      return <Chart b={b} />;
    case 'diagram':
      return <Diagram b={b} />;
    case 'photo':
      return <Photo b={b} />;
    case 'loan':
      return <Loan b={b} />;
    case 'meta':
      return null; // drawn by the guide header
  }
}
