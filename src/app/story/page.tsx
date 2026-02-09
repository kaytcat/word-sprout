'use client';

import { useState } from 'react';
import StoryCard from './components/StoryCard';
import Story from './components/StoryPage';
import AnimationSvg from '@/components/AnimationSvg';
import Button from '@/components/Button';
import useSvgatorAnimation from '../hooks/useSvgatorAnimation';

const MOCK_DATA_STORIES = [
  {
    title: 'Surprise Hat',
    coverSrc: 'surprise-hat-cover',
    coverLabel: 'Surprise Hat story cover image',
    id: 1,
    level: 1,
  },
];

const MOCK_DATA_STORY = {
  title: 'Surprise Hat',
  id: '1',
  level: 1,
  pages: [
    {
      page: 1,
      text: 'I see a cat.',
      imageSrc: 'I-see-a-cat',
      imageLabel: 'I see a cat',
      pauseAt: 3000,
    },
    {
      page: 2,
      text: 'The cat is on a hat',
      imageSrc: 'cat-on-the-hat',
      imageLabel: 'The cat is on a hat',
      pauseAt: 3000,
    },
    {
      page: 3,
      text: 'The cat is on my hat',
      imageSrc: 'cat-on-my-hat',
      imageLabel: 'The cat is on my hat',
      pauseAt: 1500,
    },
    {
      page: 4,
      text: 'I can not see!',
      imageSrc: 'cat-on-my-hat',
      imageLabel: 'I can not see!',
      pauseAt: 1500,
    },
  ],
};

export default function StoryPage() {
  const [currentPage, setCurrentPage] = useState(0);
  const showCoverImage = currentPage === 0;

  useSvgatorAnimation({
    id: MOCK_DATA_STORIES[0].coverSrc,
    animateOn: 'hover',
  });

  return (
    <section className="flex flex-col align-center items-center justify-center gap-5 mx-auto max-w-9/12 min-h-[90vh]">
      <StoryCard>
        {showCoverImage ? (
          <>
            <AnimationSvg
              id={MOCK_DATA_STORIES[0].coverSrc}
              name={MOCK_DATA_STORIES[0].coverSrc}
              label={MOCK_DATA_STORIES[0].coverLabel}
              styles={{ width: '100%', height: '100%' }}
            />
            <Button
              onClick={() => setCurrentPage(1)}
              value="Start reading ▶▷"
            />
          </>
        ) : (
          <Story pages={MOCK_DATA_STORY.pages} />
        )}
      </StoryCard>
      {!showCoverImage && (
        <Button onClick={() => setCurrentPage(0)} value="Back ↩" />
      )}
    </section>
  );
}
