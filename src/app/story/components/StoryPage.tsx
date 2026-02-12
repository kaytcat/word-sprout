'use client';
import { useEffect, useState, useRef } from 'react';
import classNames from 'classnames';

import useSpeechToText from '../hooks/useSpeechToText';
import { useMicrophoneVisualizer } from '../hooks/useMicrophoneVisualizer';
import Page from './Page';
import BarVisualization from './BarVisualization';
import ControlButton from '@/components/ControlButton/ControlButton';
import styles from './index.module.css';
import { StoryProps } from '../types';
import StoryCard from './StoryCard';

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
  const startedRef = useRef(false);
  const isFirstPage = (p: number) => p === 0;
  const isLastPage = (p: number) => p === pages.length - 1;
  const [pageAnimation, setPageAnimation] = useState<PageAnimationState>({
    currentPage: 0,
    firstPage: {
      visible: true,
      animate: null,
      reverseAnimation: false,
      page: 0,
    },
    secondPage: {
      visible: false,
      animate: null,
      reverseAnimation: false,
      page: 0,
    },
  });

  const {
    spokenText,
    startListening,
    forceStopListening,
    resetSpokenText,
    analyser,
    isListening,
  } = useSpeechToText();
  const level = useMicrophoneVisualizer(analyser);
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    startListening();
  }, []);
  const getPageAnimation = (
    prevAnimations: PageAnimationState,
    reverseAnimation: boolean,
    page: number,
  ): PageAnimationState => {
    return {
      currentPage: page,
      firstPage: {
        visible: !prevAnimations.firstPage.visible,
        animate: prevAnimations.firstPage.animate === 'out' ? 'in' : 'out',
        reverseAnimation,
        page: prevAnimations.firstPage.visible
          ? prevAnimations.firstPage.page
          : page,
      },
      secondPage: {
        visible: !prevAnimations.secondPage.visible,
        animate: prevAnimations.secondPage.animate === 'in' ? 'out' : 'in',
        reverseAnimation,
        page: prevAnimations.secondPage.visible
          ? prevAnimations.secondPage.page
          : page,
      },
    };
  };

  const handleNextPage = () => {
    resetSpokenText();

    setPageAnimation((prev) => {
      if (isLastPage(prev.currentPage)) return prev;

      return getPageAnimation(prev, false, prev.currentPage + 1);
    });
  };

  const handlePrevPage = () => {
    resetSpokenText();

    setPageAnimation((prev) => {
      if (isFirstPage(prev.currentPage)) return prev;

      return getPageAnimation(prev, true, prev.currentPage - 1);
    });
  };

  const handlePauseMic = () => {
    if (isListening) {
      resetSpokenText();
      return forceStopListening();
    }

    return startListening();
  };

  return (
    <>
      <StoryCard>
        <div
          className={classNames(
            'flex p-16 pb-30 flex-col w-full h-full',
            styles.page,
            {
              [styles.visible]: pageAnimation.firstPage.visible,
              [styles.reverseAnimation]:
                pageAnimation.firstPage.reverseAnimation,
              [styles.animateOut]: pageAnimation.firstPage.animate === 'out',
              [styles.animateIn]: pageAnimation.firstPage.animate === 'in',
            },
          )}
        >
          <Page
            active={pageAnimation.firstPage.visible}
            spokenText={spokenText}
            onAllWordsRead={handleNextPage}
            page={pages[pageAnimation.firstPage.page]}
          />
        </div>

        <div
          className={classNames(
            'flex p-16 pb-30 flex-col w-full h-full',
            styles.page,
            {
              [styles.visible]: pageAnimation.secondPage.visible,
              [styles.reverseAnimation]:
                pageAnimation.secondPage.reverseAnimation,
              [styles.animateOut]: pageAnimation.secondPage.animate === 'out',
              [styles.animateIn]:
                pageAnimation.secondPage.animate === 'in' ||
                !pageAnimation.secondPage.animate,
            },
          )}
        >
          <Page
            active={pageAnimation.secondPage.visible}
            spokenText={spokenText}
            onAllWordsRead={handleNextPage}
            page={pages[pageAnimation.secondPage.page]}
          />
        </div>
        <div className="absolute bottom-18 left-0 w-full">
          <BarVisualization level={isListening ? level : 0} />
        </div>
      </StoryCard>
      <nav className="flex mb-8 justify-between whitespace-nowrap gap-5 w-full z10 left-0 py-5 text-2xl">
        <ControlButton onClick={handlePrevPage} value="◀ Back" />
        <div className="flex gap-2 justify-center w-full">
          <ControlButton
            onClick={handlePrevPage}
            href="/stories"
            ariaLabel="Back to stories"
            value="◼"
          />

          <ControlButton
            onClick={handlePauseMic}
            ariaLabel={isListening ? 'Pause microphone' : 'Resume microphone'}
            value={
              <span className="relative">
                <span
                  className={classNames(styles.slash, { hidden: isListening })}
                >
                  │
                </span>
                🎤︎︎
              </span>
            }
          />
        </div>
        <ControlButton onClick={handleNextPage} value="▶ Next" />
      </nav>
    </>
  );
};

export default StoryPage;
