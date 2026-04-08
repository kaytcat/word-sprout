import Skeleton from '@/components/Skeleton';
import StoryCard from './StoryCard';

const LoadingStory = () => {
  return (
    <>
      <StoryCard>
        <div
          data-testid="loading-skeleton"
          className="flex flex-col items-center gap-0 h-full"
        >
          <div className="flex relative w-full h-full justify-center items-center flex-1 min-h-0">
            <div className="relative w-[60%] aspect-square  rounded-full overflow-hidden">
              <Skeleton />
            </div>
          </div>
          <div className="shrink-0 mb-5 rounded-2xl overflow-hidden relative w-100 h-20">
            <Skeleton />
          </div>
          <div className="shrink-0 mb-5 rounded-2xl overflow-hidden relative w-80 h-10">
            <Skeleton />
          </div>
        </div>
      </StoryCard>
      <div className="flex relative mb-8 justify-between whitespace-nowrap gap-5 w-full z10 left-0 py-5 text-2xl">
        <div className="rounded-full w-30 h-12 overflow-hidden relative">
          <Skeleton />
        </div>
        <div className="flex gap-2">
          <div className="rounded-full w-20 h-12 overflow-hidden relative">
            <Skeleton />
          </div>
          <div className="rounded-full w-20 h-12 overflow-hidden relative">
            <Skeleton />
          </div>
        </div>
        <div className="rounded-full w-30 h-12 overflow-hidden relative">
          <Skeleton />
        </div>
      </div>
    </>
  );
};

export default LoadingStory;
