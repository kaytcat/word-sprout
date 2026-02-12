import classNames from 'classnames';
import useSvgatorAnimation from '@/app/hooks/useSvgatorAnimation';
import StoryWord from './StoryWord';
import AnimationSvg from '@/components/AnimationSvg';

import styles from './index.module.css';

import { StoryProps, MatchedWordsProps } from '../types';
import { useEffect, useRef } from 'react';

const Page = ({
  active,
  spokenText,
  page,
  onAllWordsRead,
}: {
  active: boolean;
  spokenText: string[];
  page: StoryProps;
  onAllWordsRead: () => void;
}) => {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { text, imageSrc, imageLabel, pauseAt } = page;
  const arrayOfText = text.split(' ');
  const listOfWords = text
    .replace('.', '')
    .toLowerCase()
    .split(' ')
    .map(
      (word): MatchedWordsProps => ({
        word,
        status: 'unmatched',
      }),
    );

  const matchedWordsList = spokenText.reduce(
    (acc: MatchedWordsProps[], text) => {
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
    },
    listOfWords,
  );

  const allWordsRead = matchedWordsList.every(
    ({ status }) => status !== 'unmatched',
  );

  useEffect(() => {
    if (!timeoutRef.current) {
      if (allWordsRead && active) {
        timeoutRef.current = setTimeout(() => {
          onAllWordsRead();

          timeoutRef.current = null;
        }, 2000);
      }
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [allWordsRead, onAllWordsRead, active]);

  useSvgatorAnimation({
    id: imageSrc,
    animateOn: 'load',
    pauseAt,
    resume: allWordsRead,
  });

  return (
    <>
      <AnimationSvg
        id={imageSrc}
        name={imageSrc}
        label={imageLabel}
        styles={{ width: '100%', height: '100%' }}
      />
      <p
        className={classNames(
          'shrink-0 m-0 text-6xl text-zinc-700 leading-none text-center',
          {
            [styles.animate]: false,
          },
        )}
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
  );
};

export default Page;
