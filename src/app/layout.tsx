import type { Metadata } from 'next';
import { Climate_Crisis, Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const climateCrisis = Climate_Crisis({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-climate-crisis',
});

const geist = Geist({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-geist',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-geist-mono',
});

export const metadata: Metadata = {
  title: 'G. Sai Siddharth — Product Delivery & AI Engineering',
  description:
    '50% Product & Delivery Management, 50% AI & Backend Engineering. Building full-stack TypeScript systems and owning release sign-off for Apple Inc.’s Chorus platform at Wipro.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${climateCrisis.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <body className="bg-light-surface text-light-on-surface font-body antialiased">
        {children}
      </body>
    </html>
  );
}
