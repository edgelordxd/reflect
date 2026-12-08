'use client';
import { linearChain } from '@/lib/flow';
import { FlowSteps } from './FlowSteps';
import { MermaidDiagram } from './MermaidDiagram';
import type { DiagramProps } from './types';

/** A straight chain becomes numbered steps; anything with branches is drawn by Mermaid. */
export function Diagram({ block }: DiagramProps) {
  const chain = linearChain(block.mermaid);
  return chain ? <FlowSteps block={block} chain={chain} /> : <MermaidDiagram block={block} />;
}
