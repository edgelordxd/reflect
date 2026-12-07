import type { Metadata, Viewport } from 'next';
import { Onest } from 'next/font/google';
import '@/styles/tokens.css';
import '@/styles/glass.css';
import '@/styles/accent.css';
import '@/styles/motion.css';
import '@/styles/components.css';
import '@/styles/app.css';

const onest = Onest({ subsets: ['latin', 'cyrillic'], weight: ['400', '500', '600', '700'], variable: '--font-main' });

export const metadata: Metadata = {
  title: 'reflect',
  description:
    'Say what you want to learn, answer up to three quick questions, get a guide written for your situation.',
  icons: { icon: '/icon.svg', apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'reflect', statusBarStyle: 'default' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#eef0fb',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-accent="violet" className={onest.variable}>
      <body>{children}</body>
    </html>
  );
}
