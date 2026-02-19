import { usePageStore } from '@/app/providers/pages-store-provider';
import ControlButton from '@/components/ControlButton/ControlButton';
import classNames from 'classnames';

import styles from './index.module.css';

interface StoryControlsProps {
  lastPage: boolean;
  onNextPage: () => void;
  onPrevPage: () => void;
  onPauseMic: () => void;
  isListening: boolean;
}

const StoryControls = ({
  lastPage,
  onNextPage,
  onPrevPage,
  onPauseMic,
  isListening,
}: StoryControlsProps) => {
  const { readingState, restart } = usePageStore((state) => state);
  const storyIsCompleted = readingState === 'completed';

  if (storyIsCompleted && lastPage) {
    return (
      <nav className="flex mb-8 justify-between whitespace-nowrap gap-5 w-full z10 left-0 py-5 text-2xl">
        <ControlButton href="/stories" value="◀ Back to stories" />
        <ControlButton value="Restart ↺" onClick={restart} />
      </nav>
    );
  }

  return (
    <nav className="flex mb-8 justify-between whitespace-nowrap gap-5 w-full z10 left-0 py-5 text-2xl">
      <ControlButton onClick={onPrevPage} value="◀ Back" />
      <div className="flex gap-2 justify-center w-full">
        <ControlButton href="/stories" ariaLabel="Back to stories" value="◼" />

        <ControlButton
          onClick={onPauseMic}
          ariaLabel={isListening ? 'Pause microphone' : 'Resume microphone'}
          value={
            <span className="relative">
              <span
                className={classNames(styles.slash, {
                  hidden: isListening,
                })}
              >
                │
              </span>
              🎤︎︎
            </span>
          }
        />
      </div>
      <ControlButton onClick={() => onNextPage()} value="Next ▶" />
    </nav>
  );
};

export default StoryControls;
