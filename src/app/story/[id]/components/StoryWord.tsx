import classNames from 'classnames';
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
  return (
    <span className="px-1 py-3 relative rounded-lg overflow-hidden">
      <span
        className={classNames(
          "before:block before:absolute before:inset-0 before:-z-1 before:content-['']",
          {
            'before:bg-(--accent-primary)': highlightedStatus !== 'unmatched',
          },
        )}
      >
        {word}
      </span>
      {showTrailingSpace && ' '}
    </span>
  );
};

export default memo(StoryWord);
