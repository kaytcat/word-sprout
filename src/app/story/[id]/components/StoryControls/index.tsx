import { usePageStore } from '@/app/providers/pages-store-provider';

import EndControls from './EndControls';
import FullControls from './FullControls';

interface StoryControlsProps {
  onPauseMic: () => void;
  isListening: boolean;
}

const StoryControls = ({ onPauseMic, isListening }: StoryControlsProps) => {
  const { readingState, isLastPage } = usePageStore((state) => state);
  const storyIsCompleted = readingState === 'completed';

  return (
    <nav
      role="navigation"
      aria-label="Story Controls"
      className="flex justify-between whitespace-nowrap gap-1 sm:gap-5 w-full z10 left-0 py-5 text-2xl"
    >
      {storyIsCompleted && isLastPage ? (
        <EndControls />
      ) : (
        <FullControls onPauseMic={onPauseMic} isListening={isListening} />
      )}
    </nav>
  );
};

export default StoryControls;
