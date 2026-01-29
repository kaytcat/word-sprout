import { memo } from 'react';

interface StoryWordProps {
  word: string;
  highlightedStatus?: 'matched' | 'unmatched' | 'skipped';
  showTrailingSpace?: boolean;
}

const StoryWord = ({
  word,
  highlightedStatus = 'unmatched',
  showTrailingSpace = false,
}: StoryWordProps) => {
  const getHighlightedStatusClass = (
    status: StoryWordProps['highlightedStatus'],
  ) => {
    switch (status) {
      case 'matched':
        return 'text-green-500';
      case 'unmatched':
        return 'text-zinc-700';
      case 'skipped':
        return 'text-green-800';
      default:
        return '';
    }
  };

  return (
    <span className={getHighlightedStatusClass(highlightedStatus)}>
      {word}
      {showTrailingSpace && ' '}
    </span>
  );
};

export default memo(StoryWord);
