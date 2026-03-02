type StoryItem = {
  id: string;
  page: number;
  text: string;
  imageSrc: string;
  imageLabel: string;
  pauseAt?: number;
};

type StoryProps = {
  id: string;
  title: string;
  cover: string;
  story: StoryItem[];
};

type MatchedWordsProps = {
  word: string;
  status: 'unmatched' | 'matched' | 'skipped';
};

export type { StoryItem, MatchedWordsProps, StoryProps };
