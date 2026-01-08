'use client';
import useTypedWords from '../hooks/useTypedWords';
import StoryWord from './StoryWord';

interface StoryPageProps {
  text: string;
}

const StoryPage = ({ text }: StoryPageProps) => {
  const arrayOfText = text.split(' ');
  const listOfWords = text.replace('.', '').toLowerCase().split(' ');
  const typedWords = useTypedWords().split(' ');

  return (
    <p className="text-6xl text-zinc-700 leading-none">
      {listOfWords.map((word, index) => {
        return (
          <StoryWord
            word={arrayOfText[index]}
            highlighted={word === typedWords[index]}
            showTrailingSpace={index < arrayOfText.length - 1}
            key={index}
          />
        );
      })}
    </p>
  );
};

export default StoryPage;
