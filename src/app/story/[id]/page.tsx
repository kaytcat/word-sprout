import { Suspense } from 'react';

import Story from './components/Story';
import StoryCard from './components/StoryCard';
import getStory from '@/app/lib/story/getStory';
import Skeleton from '@/components/Skeleton';
import LoadingStory from './components/LoadingStory';

export default async function StoryPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = await params;

  const story = getStory(id);

  return (
    <section className="h-[calc(100vh)] sm:mx-auto w-full px-5 sm:max-w-9/12 md:max-w-6/12 gap-5 flex flex-col items-center justify-center">
      <Suspense fallback={<LoadingStory />}>
        <Story story={story} />
      </Suspense>
    </section>
  );
}
