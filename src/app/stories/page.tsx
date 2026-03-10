import type { Metadata } from 'next';
import { Suspense } from 'react';

import getStories from '@/lib/stories/getStories';
import LoadingStories from './components/LoadingStories';
import Stories from './components/Stories';

export const metadata: Metadata = {
  description:
    'Browse our collection of interactive stories designed to help children learn to read. Each story features AI speech recognition and real-time animation.',
  openGraph: {
    description: 'Browse interactive stories for kids',
    images: [{ height: 630, url: '/og-image.png', width: 1200 }],
    title: 'Stories | Word Sprout',
    type: 'website',
  },
  title: 'Stories | Word Sprout',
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
