import { APP_NAME, DESCRIPTION, PAGE_COLOR } from '@/lib/constants/brand';
import { HOME_ACCENT } from '@/lib/constants/tint';
import { BG_FLAG, INTRO_FLAG } from './constants';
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
  title: APP_NAME,
  description: DESCRIPTION,
  icons: { icon: '/icon.svg', apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: 'default' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content', // Android: the keyboard shrinks the layout, so the bottom composer stays visible
  themeColor: PAGE_COLOR,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-accent={HOME_ACCENT} className={onest.variable} suppressHydrationWarning>
      <head>
        {/* Before paint: first visit (home starts hidden, AskScreen plays the intro) and calm mode (still background). */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_FLAG + BG_FLAG }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
