import { Suspense } from 'react';
import type { Metadata } from 'next';

import Stories from './components/Stories';
import getStories from '@/lib/stories/getStories';
import LoadingStories from './components/LoadingStories';

export const metadata: Metadata = {
  title: 'Stories | Word Sprout',
  description:
    'Browse our collection of interactive stories designed to help children learn to read. Each story features AI speech recognition and real-time animation.',
  openGraph: {
    title: 'Stories | Word Sprout',
    description: 'Browse interactive stories for kids',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
};

export default function StoriesPage() {
  const stories = getStories();

  return (
    <section className="m-auto max-w-10/12 pt-5 md:pt-0 sm:max-w-7/12 gap-5 flex flex-col items-center justify-center min-h-[calc(100vh-60px)] md:min-h-[calc(100vh-56px)]">
      <div className="text-center pb-10">
        <h1 className="text-4xl font-bold font-display">Stories</h1>
        <p className="mt-4 text-lg">Explore our collection of stories.</p>
      </div>
      <Suspense fallback={<LoadingStories />}>
        <Stories stories={stories} />
      </Suspense>
    </section>
  );
}
