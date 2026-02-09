interface StoryCardProps {
  children: React.ReactNode;
}

const StoryCard = ({ children }: StoryCardProps) => {
  return (
    <div className="relative flex w-full h-[70vh] max-w-9/12 flex-col items-center p-16 bg-white rounded-lg shadow-md overflow-hidden">
      {children}
    </div>
  );
};

export default StoryCard;
