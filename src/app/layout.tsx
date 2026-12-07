import { DESCRIPTION } from '@/lib/brand';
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
  description: DESCRIPTION,
  icons: { icon: '/icon.svg', apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'reflect', statusBarStyle: 'default' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content', // Android: the keyboard shrinks the layout, so the bottom composer stays visible
  themeColor: '#eef0fb',
};

// Same key as src/lib/prefs.ts (calm mode).
const BG_FLAG = `try{if(localStorage.getItem('bg:v1')==='still')document.documentElement.dataset.bg='still'}catch(e){}`;
const INTRO_FLAG = `try{if(!localStorage.getItem('intro:v1')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.intro='1'}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-accent="black" className={onest.variable} suppressHydrationWarning>
      <head>
        {/* Before paint: first visit (home starts hidden, AskScreen plays the intro) and calm mode (still background). */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_FLAG + BG_FLAG }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
