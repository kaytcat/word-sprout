import { usePageStore } from '@/app/providers/pages-store-provider';

import EndControls from './EndControls';
import FullControls from './FullControls';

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
  const { readingState } = usePageStore((state) => state);
  const storyIsCompleted = readingState === 'completed';

  return (
    <nav className="flex justify-between whitespace-nowrap gap-1 sm:gap-5 w-full z10 left-0 py-5 text-2xl">
      {storyIsCompleted && lastPage ? (
        <EndControls />
      ) : (
        <FullControls
          onPrevPage={onPrevPage}
          onNextPage={onNextPage}
          onPauseMic={onPauseMic}
          isListening={isListening}
        />
      )}
    </nav>
  );
};

export default StoryControls;
