import type { Metadata } from 'next';
import { Suspense } from 'react';

import getStory from '@/app/lib/story/getStory';
import LoadingStory from './components/LoadingStory';
import Story from './components/Story';

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const { id } = await params;
  const story = await getStory(id);
  const title = story?.title || 'Story';

  return {
    description: `Read "${title}" with interactive storytelling on Word Sprout. Make reading fun!`,
    openGraph: {
      description: `Read and learn "${title}" with Word Sprout`,
      images: [{ url: story?.cover || '/og-image.png' }],
      title: `${title} | Word Sprout`,
      type: 'website',
    },
    title: `${title} | Word Sprout`,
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
