import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Nami — Nasi, Lauk, Cerita',
  description: 'Racik nasi dan lauk favoritmu di Nami.',

  icons: {
    icon: [
      {
        url: '/nami-mark.svg',
        type: 'image/svg+xml',
      },
    ],
    shortcut: '/nami-mark.svg',
    apple: '/nami-mark.svg',
  },

  applicationName: 'NAMI Kitchen',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
