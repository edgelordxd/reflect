import { DeckScreen } from '@/components/DeckScreen';
import { LiquidBg } from '@/components/LiquidBg';
import type { Metadata } from 'next';
import '@/styles/deck.css';

export const metadata: Metadata = {
  title: 'reflect · презентація',
  robots: { index: false },
};

export default function DeckPage() {
  return (
    <>
      <LiquidBg />
      <DeckScreen />
    </>
  );
}
