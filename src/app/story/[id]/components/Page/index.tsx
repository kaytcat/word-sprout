import classNames from 'classnames';
import { useEffect, useRef, memo, useMemo } from 'react';

import useSvgatorAnimation from '@/app/hooks/useSvgatorAnimation';
import { usePageStore } from '@/app/providers/pages-store-provider';
import AnimationSvg from '@/components/AnimationSvg';
import { StoryItem } from '@/lib/story/types';

import StoryWord from '../StoryWord';
import { createWordsList, updateMatchedWords } from './helpers';

import styles from './index.module.css';

const Page = ({
  spokenText,
  page,
  slot,
}: {
  spokenText: string[];
  page: StoryItem;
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
  const wordsToMatch = useMemo(() => createWordsList(text), [text]);
  const matchedWordsList = active
    ? updateMatchedWords(wordsToMatch, spokenText)
    : [];

  const allWordsRead = active
    ? matchedWordsList.every(({ status }) => status !== 'unmatched')
    : false;

  useEffect(() => {
    if (!timeoutRef.current && allWordsRead) {
      timeoutRef.current = setTimeout(() => {
        // Delay success until final animation completes
        setReadingState('completed');
        timeoutRef.current = null;
      }, 1500);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [allWordsRead, setReadingState]);

  useSvgatorAnimation({
    animateOn: 'load',
    id: imageSrc,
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
          [styles.visible]: active,
          [styles.reverseAnimation]: direction !== 'next',
          [styles.animateOut]: animationState === 'animating' && !active,
          [styles.animateIn]: animationState === 'animating' && active,
        },
      )}
    >
      <div className="relative flex-1 min-h-0">
        <AnimationSvg
          dataTestId={
            active ? 'animation-svg-active' : 'animation-svg-inactive'
          }
          id={imageSrc}
          name={imageSrc}
          label={imageLabel}
          styles={{ height: '100%', width: '100%' }}
        />
      </div>
      <p
        data-testid={active ? 'story-words' : 'story-words-inactive'}
        className="shrink-0 m-0 text-6xl text-zinc-700 leading-none text-center flex gap-x-2 gap-y-2 flex-wrap  justify-center"
      >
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
