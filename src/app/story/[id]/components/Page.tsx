import { useEffect, useRef, memo } from 'react';
import classNames from 'classnames';

import useSvgatorAnimation from '@/app/hooks/useSvgatorAnimation';
import { usePageStore } from '@/app/providers/pages-store-provider';
import AnimationSvg from '@/components/AnimationSvg';
import StoryWord from './StoryWord';

import { StoryItem, MatchedWordsProps } from '@/lib/story/types';

import styles from './index.module.css';

const Page = ({
  spokenText,
  page,
  onAllWordsRead,
  slot,
}: {
  spokenText: string[];
  page: StoryItem;
  onAllWordsRead: () => void;
  slot: 'A' | 'B';
}) => {
  const {
    activeSlot,
    direction,
    animationState,
    finishAnimation,
    readingState,
    setReadingState,
  } = usePageStore((state) => state);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const active = slot === activeSlot;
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
      if (allWordsRead && active && readingState !== 'completed') {
        timeoutRef.current = setTimeout(() => {
          setReadingState('completed');

          onAllWordsRead();
          timeoutRef.current = null;
        }, 1000);
      }
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [allWordsRead, onAllWordsRead, active, setReadingState, readingState]);

  useSvgatorAnimation({
    id: imageSrc,
    animateOn: 'load',
    pauseAt,
    resume: allWordsRead,
  });

  return (
    <div
      onAnimationEnd={finishAnimation}
      className={classNames(
        'flex p-10 pb-30 flex-col w-full h-full z-1',
        styles.page,
        {
          [styles.visible]: activeSlot === slot,
          [styles.reverseAnimation]: direction !== 'next',
          [styles.animateOut]:
            animationState === 'animating' && activeSlot !== slot,
          [styles.animateIn]:
            animationState === 'animating' && activeSlot === slot,
        },
      )}
    >
      <div className="relative flex-1 min-h-0">
        <AnimationSvg
          id={imageSrc}
          name={imageSrc}
          label={imageLabel}
          styles={{ width: '100%', height: '100%' }}
        />
      </div>
      <p className="shrink-0 m-0 text-6xl text-zinc-700 leading-none text-center">
        {matchedWordsList.map(({ word, status }, index) => {
          return (
            <StoryWord
              word={arrayOfText[index]}
              highlightedStatus={
                readingState === 'completed' ? 'matched' : status
              }
              showTrailingSpace={index < arrayOfText.length - 1}
              key={index}
            />
          );
        })}
      </p>
    </div>
  );
};

export default memo(Page);
