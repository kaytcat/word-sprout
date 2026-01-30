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
        return 'bg-(--color-mint)';
      case 'unmatched':
        return '';
      case 'skipped':
        return 'bg-(--color-mint)';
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
