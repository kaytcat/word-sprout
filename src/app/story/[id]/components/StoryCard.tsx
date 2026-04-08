interface StoryCardProps {
  children: React.ReactNode;
}

const StoryCard = ({ children }: StoryCardProps) => {
  return (
    <div
      data-testid="story-card"
      className="relative flex w-full h-[65vh] flex-col items-center bg-white rounded-lg shadow-md overflow-hidden"
    >
      {children}
    </div>
  );
};

export default StoryCard;
