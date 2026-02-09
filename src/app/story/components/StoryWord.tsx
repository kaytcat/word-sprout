import { memo } from 'react';
import classNames from 'classnames';

import styles from './index.module.css';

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
        return styles.highlighted;
      case 'unmatched':
        return '';
      case 'skipped':
        return styles.highlighted;
      default:
        return '';
    }
  };

  return (
    <span>
      <span
        className={classNames(getHighlightedStatusClass(highlightedStatus))}
      >
        {word}
      </span>
      {showTrailingSpace && ' '}
    </span>
  );
};

export default memo(StoryWord);
