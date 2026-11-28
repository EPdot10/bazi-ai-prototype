import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://ming.epdotstudio.com'),
  title: {
    default: 'MING — Your Chinese birth chart, explained honestly',
    template: '%s · MING',
  },
  description:
    'Find your BaZi Day Master in 30 seconds, then explore your timing, relationships and the year ahead in plain English or Chinese. A cultural reflection tool, not a prophecy.',
  openGraph: {
    type: 'website',
    siteName: 'MING',
    images: ['/art/og-default.svg'],
  },
  icons: { icon: '/favicon.svg' },
  other: { google: 'notranslate' },
};

export const viewport: Viewport = { themeColor: '#e8ece3' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" translate="no">
      <body className="notranslate antialiased">{children}</body>
    </html>
  );
}
