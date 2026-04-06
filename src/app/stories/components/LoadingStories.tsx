import Skeleton from '@/components/Skeleton';

const LoadingStory = () => {
  return (
    <div
      data-testid="loading-skeleton"
      className="relative grid w-full grid-cols-3 gap-4 content-center justify-center"
    >
      <div className="relative w-full h-full bg-white shadow-md rounded-xl aspect-4/3 flex flex-col overflow-hidden items-center">
        <Skeleton />
      </div>
      <div className="relative w-full h-full bg-white shadow-md rounded-xl aspect-4/3 flex flex-col overflow-hidden items-center">
        <Skeleton />
      </div>
    </div>
  );
};

export default LoadingStory;
