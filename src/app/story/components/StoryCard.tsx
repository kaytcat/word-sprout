interface StoryCardProps {
  children: React.ReactNode;
}

const StoryCard = ({ children }: StoryCardProps) => {
  console.log('IN STORY CARD');
  return (
    <div className="flex w-full max-w-4xl flex-col items-center justify-between py-28 px-16 bg-white rounded-lg shadow-md dark:bg-black">
      {children}
    </div>
  );
};

export default StoryCard;
