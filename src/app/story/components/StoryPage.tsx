'use client';
import { useEffect, useRef } from 'react';

import Page from './Page';
import StoryCard from './StoryCard';
import Success from './Success';
import StoryControls from './StoryControls';
import BarVisualization from './BarVisualization';

import useSpeechToText from '../hooks/useSpeechToText';
import { usePageStore } from '@/app/providers/pages-store-provider';

import { StoryProps } from '../types';

interface StoryPageProps {
  pages: StoryProps[];
}

interface PageAnimationState {
  currentPage: number;
  firstPage: {
    visible: boolean;
    animate: 'in' | 'out' | null;
    reverseAnimation: boolean;
    page: number;
  };
  secondPage: {
    visible: boolean;
    animate: 'in' | 'out' | null;
    reverseAnimation: boolean;
    page: number;
  };
}

const StoryPage = ({ pages }: StoryPageProps) => {
  const {
    prevPage,
    activeSlot,
    animationState,
    decrementPage,
    incrementPage,
    currentPage,
    readingState,
    restart,
  } = usePageStore((state) => state);
  const startedRef = useRef(false);
  const isFirstPage = (p: number) => p === 0;
  const isLastPage = (p: number) => p === pages.length - 1;
  const lastPage = currentPage === pages.length - 1;

  const {
    spokenText,
    startListening,
    forceStopListening,
    resetSpokenText,
    analyser,
    isListening,
  } = useSpeechToText();

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    startListening();
    restart();
  }, []);

  const handleNextPage = (delay = false) => {
    if (isLastPage(currentPage)) return;

    resetSpokenText();

    if (!delay) {
      return incrementPage();
    }

    setTimeout(() => {
      incrementPage();
    }, 2000);
  };

  const handlePrevPage = () => {
    if (isFirstPage(currentPage)) return;
    resetSpokenText();

    decrementPage();
  };

  const handlePauseMic = () => {
    if (isListening) {
      resetSpokenText();
      return forceStopListening();
    }

    return startListening();
  };

  const getPage = (slot: 'A' | 'B') => {
    if (animationState === 'animating' && activeSlot !== slot) {
      return pages[prevPage];
    }

    return pages[currentPage];
  };

  return (
    <>
      <StoryCard>
        {readingState === 'completed' && <Success isLastPage={lastPage} />}
        <Page
          slot="A"
          spokenText={spokenText}
          onAllWordsRead={() => handleNextPage(true)}
          page={getPage('A')}
        />

        <Page
          slot="B"
          spokenText={spokenText}
          onAllWordsRead={() => handleNextPage(true)}
          page={getPage('B')}
        />

        <div className="absolute bottom-18 left-0 w-full z-0">
          <BarVisualization analyser={analyser} isListening={isListening} />
        </div>
      </StoryCard>
      <StoryControls
        lastPage={lastPage}
        onNextPage={handleNextPage}
        onPrevPage={handlePrevPage}
        onPauseMic={handlePauseMic}
        isListening={isListening}
      />
    </>
  );
};

export default StoryPage;
