import { use } from 'react';

import Story from '../Story';

import { StoryItem } from '@/lib/stories/types';

export default function Stories({
  stories,
}: {
  stories: Promise<StoryItem[]>;
}) {
  const allStories = use(stories);

  return (
    <ul className="grid w-full grid-cols-1 auto-rows-max md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-8 content-center justify-center">
      {allStories.map((story) => (
        <li key={story.id}>
          <Story story={story} />
        </li>
      ))}
    </ul>
  );
}
