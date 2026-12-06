import type { Metadata } from 'next';
import { Geist } from 'next/font/google';

import { cn } from 'common/utils';

import { Providers } from './providers';

import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  description: 'Forum gry fabularnej PBF w uniwersum Fairy Tail',
  title: 'MageGuildWars',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pl" className={cn('font-sans', geist.variable)}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
