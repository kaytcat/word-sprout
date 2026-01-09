interface StoryWordProps {
  word: string;
  highlighted?: boolean;
  showTrailingSpace?: boolean;
}

const StoryWord = ({
  word,
  highlighted = false,
  showTrailingSpace = false,
}: StoryWordProps) => {
  return (
    <span className={highlighted ? 'text-fuchsia-500' : undefined}>
      {word}
      {showTrailingSpace && ' '}
    </span>
  );
};

export default StoryWord;
