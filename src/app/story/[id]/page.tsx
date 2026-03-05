import { Suspense } from 'react';
import type { Metadata } from 'next';

import Story from './components/Story';
import getStory from '@/app/lib/story/getStory';
import LoadingStory from './components/LoadingStory';

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const { id } = await params;
  const story = await getStory(id);
  const title = story?.title || 'Story';

  return {
    title: `${title} | Word Sprout`,
    description: `Read "${title}" with interactive storytelling on Word Sprout. Make reading fun!`,
    openGraph: {
      title: `${title} | Word Sprout`,
      description: `Read and learn "${title}" with Word Sprout`,
      type: 'website',
      images: [{ url: story?.cover || '/og-image.png' }],
    },
  };
}

export default async function StoryPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = await params;

  const story = getStory(id);

  return (
    <section className="min-h-[calc(100vh-65px)] sm:min-h-[calc(100vh-56px)] sm:mx-auto w-full px-3 sm:px-5 sm:max-w-9/12 md:max-w-6/12 pt-3 sm:pt-5 gap-y-2 flex flex-col items-center justify-self-start sm:justify-center">
      <Suspense fallback={<LoadingStory />}>
        <Story story={story} />
      </Suspense>
    </section>
  );
}
