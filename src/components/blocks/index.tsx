import { Callout } from './Callout';
import { Chart } from './Chart';
import { Checklist } from './Checklist';
import { Diagram } from './Diagram';
import { Loan } from './Loan';
import { Photo } from './Photo';
import { Quiz } from './Quiz';
import { Roadmap } from './Roadmap';
import { Stat } from './Stat';
import { Steps } from './Steps';
import { Table } from './Table';
import { TextBlock } from './TextBlock';
import type { BlockViewProps } from './types';

/** The model decides which block fits; this switch decides how each one is drawn. */
export function BlockView({ block }: BlockViewProps) {
  switch (block.type) {
    case 'heading':
      return <h2 className="sec-h">{block.text}</h2>;
    case 'text':
      return <TextBlock block={block} />;
    case 'callout':
      return <Callout block={block} />;
    case 'checklist':
      return <Checklist block={block} />;
    case 'steps':
      return <Steps block={block} />;
    case 'table':
      return <Table block={block} />;
    case 'chart':
      return <Chart block={block} />;
    case 'diagram':
      return <Diagram block={block} />;
    case 'photo':
      return <Photo block={block} />;
    case 'loan':
      return <Loan block={block} />;
    case 'roadmap':
      return <Roadmap block={block} />;
    case 'stat':
      return <Stat block={block} />;
    case 'quiz':
      return <Quiz block={block} />;
    case 'meta':
      return null; // drawn by the guide header
  }
}
