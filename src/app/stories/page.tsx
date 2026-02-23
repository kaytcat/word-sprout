import { Suspense } from 'react';

import Stories from './components/Stories';
import getStories from '@/lib/stories/getStories';
import LoadingStories from './components/LoadingStories';

export default function StoriesPage() {
  const stories = getStories();

  return (
    <section className="h-[calc(100vh-56px)] m-auto max-w-9/12 gap-5 flex flex-col items-center justify-center">
      <div className="text-center py-10">
        <h1 className="text-4xl font-bold font-display">Stories</h1>
        <p className="mt-4 text-lg">Explore our collection of stories.</p>
      </div>
      <Suspense fallback={<LoadingStories />}>
        <Stories stories={stories} />
      </Suspense>
    </section>
  );
}
