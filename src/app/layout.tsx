import { Analytics } from '@vercel/analytics/next';
import type { Metadata } from 'next';
import { Lexend, Nunito } from 'next/font/google';

import Logo from '@/components/layout/Logo';
import NavBar from '@/components/NavBar';
import { PageStoreProvider } from './providers/pages-store-provider';

import '../styles/globals.css';

const lexend = Lexend({
  subsets: ['latin'],
  variable: '--font-lexend',
});

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
});

export const metadata: Metadata = {
  authors: [{ name: 'Word Sprout' }],
  description:
    'Word Sprout helps preschool and early elementary children learn to read with interactive phonics stories, word-by-word highlighting, and real-time animations.',
  keywords: [
    'early reading',
    'phonics',
    'sight words',
    'CVC words',
    'beginner reader',
    'learn to read',
    'interactive reading',
    'read along stories',
    'kids reading app',
    'preschool reading',
    'kindergarten reading',
    'grade 1 reading',
    'children literacy',
    'speech to text',
    'word highlighting',
  ],
  metadataBase: new URL('http://localhost:3000'),
  openGraph: {
    description: 'Interactive storytelling for kids',
    images: [{ height: 600, url: '/og-image.png', width: 1200 }],
    siteName: 'Word Sprout',
    title: 'Word Sprout',
    type: 'website',
  },
  robots: 'noindex, nofollow',
  title: 'Word Sprout - Interactive Phonics Stories for Early Readers',
  twitter: {
    card: 'summary_large_image',
    description: 'Learn to read with interactive storytelling',
    images: ['/og-image.png'],
    title: 'Word Sprout',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${lexend.variable} ${nunito.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        <PageStoreProvider>
          <header className="sticky bg-white top-0 z-50 w-full items-center sm:bg-transparent">
            <div className="px-6 sm:pt-4 pt-2 flex w-full items-center justify-between">
              <Logo />
              <NavBar />
            </div>
          </header>

          <main className="relative bg-(--bg-default)">
            <svg
              aria-hidden="true"
              className="top-12 w-full sm:top-0 sm:absolute sticky z-10"
              id="header-wave"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 1200 50"
            >
              <path
                d="M0,0h1200l.840149,25q-57.501714-20.497367-92.502757-6.746958c-35.001043,13.750409-65.001938,23.750707-112.503354,12.500372s-68.003995-24.004522-111.253317-15.000448-56.030936,21.049882-84.471261,16.540042c-44.514548-7.058762-62.738357-20.075563-114.450503-21.436409s-70.763989,17.690998-117.032751,16.330152-62.496678-16.194661-110.246074-14.072466-54.115983,13.79427-102.619494,16.426329-61.560576-23.332692-106.913264-19.752216-59.674589,20.289361-101.446802,20.289361-53.70713-13.12841-84.737917-16.708885Q31.631868,9.788399,0,30.753414L0,0Z"
                transform="translate(-1.564283 0.000009)"
                fill="#fff"
              />
            </svg>
            {children}
          </main>
        </PageStoreProvider>
        <Analytics />
      </body>
    </html>
  );
}
