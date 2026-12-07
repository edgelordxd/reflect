import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'reflect',
    short_name: 'reflect',
    description:
      'Say what you want to learn, answer up to three quick questions, get a guide written for your situation.',
    start_url: '/',
    display: 'standalone',
    background_color: '#eef0fb',
    theme_color: '#eef0fb',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
