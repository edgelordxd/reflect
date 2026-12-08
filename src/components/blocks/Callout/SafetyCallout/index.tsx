'use client';
import { SafetyPopup } from '../../../SafetyPopup';
import { Md } from '../../Md';
import type { SafetyCalloutProps } from './types';
import { useLogic } from './useLogic';

/** A safety callout is shown only as a popup over the page, never as a block in the guide. */
export function SafetyCallout({ block }: SafetyCalloutProps) {
  const { open, close } = useLogic(block.title);

  if (!open) return null;

  return (
    <SafetyPopup title={block.title} onClose={close}>
      <Md text={block.md} />
    </SafetyPopup>
  );
}
