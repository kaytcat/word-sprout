'use client';
import { useRef, useEffect } from 'react';

import useTypedWords from '../hooks/useTypedWords';
import useSpeechToText from '../hooks/useSpeechToText';
import StoryWord from './StoryWord';

interface StoryPageProps {
  text: string;
}

const StoryPage = ({ text }: StoryPageProps) => {
  const arrayOfText = text.split(' ');
  const listOfWords = text.replace('.', '').toLowerCase().split(' ');
  const typedWords = useTypedWords().split(' ');

  const { partialText, finalText, stopListening, startListening } =
    useSpeechToText();
  console.log('HOOK PARTIAL RESULTS', partialText);
  console.log('HOOK FINAL RESULTS', finalText);

  return (
    <div>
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
      <button
        type="button"
        className="mt-4 bg-blue-500 text-white py-2 px-4 rounded"
        onClick={startListening}
      >
        Start Recording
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
