'use client';
import { useEffect, useRef, use } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { usePageStore } from '@/app/providers/pages-store-provider';
import { StoryProps } from '@/lib/story/types';
import useSpeechToText from '../hooks/useSpeechToText';
import BarVisualization from './BarVisualization';
import Page from './Page';
import StoryCard from './StoryCard';
import StoryControls from './StoryControls';
import Success from './Success';

const Story = ({ story }: { story: Promise<StoryProps> }) => {
  const startedRef = useRef(false);
  const { story: pages } = use(story);
  const {
    prevPage,
    activeSlot,
    animationState,
    currentPage,
    readingState,
    setTotalPages,
    restart,
  } = usePageStore(useShallow((state) => ({
    activeSlot: state.activeSlot,
    animationState: state.animationState,
    currentPage: state.currentPage,
    prevPage: state.prevPage,
    readingState: state.readingState,
    restart: state.restart,
    setTotalPages: state.setTotalPages,
  })));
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
    setTotalPages(pages.length - 1);
    startListening();

    return () => {
      restart();
    };
  }, [pages.length, setTotalPages, restart, startListening]);

  useEffect(() => {
    resetSpokenText();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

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
        {readingState === 'completed' && <Success />}
        <Page slot="A" spokenText={spokenText} page={getPage('A')} />

        <Page slot="B" spokenText={spokenText} page={getPage('B')} />

        <div className="absolute bottom-18 left-0 w-full z-0">
          <BarVisualization analyser={analyser} isListening={isListening} />
        </div>
      </StoryCard>
      <StoryControls onPauseMic={handlePauseMic} isListening={isListening} />
    </>
  );
};

export default Story;
