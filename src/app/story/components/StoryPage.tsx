'use client';
import { useEffect, useState } from 'react';
import classNames from 'classnames';

import useSpeechToText from '../hooks/useSpeechToText';
import StoryWord from './StoryWord';
import StoryAnimation from './StoryAnimation';
import styles from './index.module.css';

interface StoryPageProps {
  text: string;
}

interface MatchedWords {
  word: string;
  status: 'matched' | 'unmatched' | 'skipped';
}

const StoryPage = ({ text }: StoryPageProps) => {
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [isListening, setIsListening] = useState(false);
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

  const allWordsRead = matchedWordsList.every(
    ({ status }) => status !== 'unmatched',
  );

  const handleStopListening = () => {
    setIsListening(false);
    stopListening();
  };

  const handleStartListening = () => {
    setIsListening(true);
    startListening();
    setShouldAnimate(false);
  };

  useEffect(() => {
    if (!allWordsRead || !isListening) return;
    let timeoutFirst;
    let timeoutSecond;

    timeoutFirst = setTimeout(() => {
      setShouldAnimate(true);
      stopListening();
    }, 1000);

    return () => {
      clearTimeout(timeoutFirst);
      clearTimeout(timeoutSecond);
    };
  }, [allWordsRead, isListening, stopListening]);

  return (
    <div>
      {isListening && (
        <>
          <StoryAnimation
            id="catAnimation"
            name="I_see_a_cat"
            label="Animated cat"
            pauseAt={3000}
            resume={allWordsRead}
          />
          <p
            className={classNames('text-6xl text-zinc-700 leading-none', {
              [styles.animate]: shouldAnimate,
            })}
          >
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
        </>
      )}
      {!isListening && (
        <button
          type="button"
          className="mt-4 bg-blue-500 text-white py-2 px-4 rounded"
          onClick={handleStartListening}
        >
          Start reading
        </button>
      )}
      {isListening && (
        <button
          className="mt-4 ml-4 bg-red-500 text-white py-2 px-4 rounded"
          onClick={handleStopListening}
        >
          Stop Recording
        </button>
      )}
    </div>
  );
};

export default StoryPage;
