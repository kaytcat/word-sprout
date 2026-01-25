'use client';

import useSpeechToText from '../hooks/useSpeechToText';
import StoryWord from './StoryWord';

interface StoryPageProps {
  text: string;
}

interface MatchedWords {
  word: string;
  status: 'matched' | 'unmatched' | 'skipped';
}

const StoryPage = ({ text }: StoryPageProps) => {
  const arrayOfText = text.split(' ');
  const listOfWords = text
    .replace('.', '')
    .toLowerCase()
    .split(' ')
    .map(
      (word): MatchedWords => ({
        word,
        status: 'unmatched',
      }),
    );

  const { spokenText, stopListening, startListening } = useSpeechToText();

  const matchedWordsList = spokenText.reduce((acc: MatchedWords[], text) => {
    const matchedIndex = acc.findIndex(
      ({ word, status }) => word === text && status === 'unmatched',
    );
    if (matchedIndex !== -1) {
      acc[matchedIndex].status = 'matched';
      acc = acc.map((item, index) => {
        if (index < matchedIndex && item.status === 'unmatched') {
          return { ...item, status: 'skipped' };
        }
        return item;
      });
    }
    return acc;
  }, listOfWords);

  return (
    <div>
      <p className="text-6xl text-zinc-700 leading-none">
        {matchedWordsList.map(({ word, status }, index) => {
          return (
            <StoryWord
              word={arrayOfText[index]}
              highlightedStatus={status}
              showTrailingSpace={index < arrayOfText.length - 1}
              key={index}
            />
          );
        })}
      </p>
      <button
        type="button"
        className="mt-4 bg-blue-500 text-white py-2 px-4 rounded"
        onClick={startListening}
      >
        Start reading
      </button>
      <button
        className="mt-4 ml-4 bg-red-500 text-white py-2 px-4 rounded"
        onClick={stopListening}
      >
        Stop Recording
      </button>
    </div>
  );
};

export default StoryPage;
