import Story from './components/StoryPage';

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
      id: 'page-1',
      page: 1,
      text: 'I see a cat.',
      imageSrc: 'I-see-a-cat',
      imageLabel: 'I see a cat',
      pauseAt: 3000,
    },
    {
      id: 'page-2',
      page: 2,
      text: 'The cat is on a hat.',
      imageSrc: 'cat-on-the-hat',
      imageLabel: 'The cat is on a hat',
      pauseAt: 3000,
    },
    {
      id: 'page-3',
      page: 3,
      text: 'The cat is on my hat.',
      imageSrc: 'cat-on-my-hat',
      imageLabel: 'The cat is on my hat',
      pauseAt: 1500,
    },
    {
      id: 'page-4',
      page: 4,
      text: 'I can not see',
      imageSrc: 'I-can-not-see',
      imageLabel: 'I can not see!',
      pauseAt: 800,
    },
  ],
};

export default function StoryPage() {
  return (
    <section className="flex flex-col align-center items-center justify-center mx-auto max-w-6/12">
      <Story pages={MOCK_DATA_STORY.pages} />
    </section>
  );
}
