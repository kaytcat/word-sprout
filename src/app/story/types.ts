interface StoryProps {
  text: string;
  imageSrc: string;
  imageLabel: string;
  pauseAt?: number;
  id: string;
}

type MatchedWordsProps = {
  word: string;
  status: 'unmatched' | 'matched' | 'skipped';
};

interface StoryPageProps {
  pages: StoryProps[];
}

export type { StoryProps, MatchedWordsProps, StoryPageProps };
