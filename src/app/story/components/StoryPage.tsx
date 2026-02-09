'use client';
import { useEffect, useState, useRef } from 'react';
import classNames from 'classnames';

import useSpeechToText from '../hooks/useSpeechToText';
import Page from './Page';
import styles from './index.module.css';
import { StoryProps } from '../types';

interface StoryPageProps {
  pages: StoryProps[];
}

const StoryPage = ({ pages }: StoryPageProps) => {
  const startedRef = useRef(false);
  const isFirstPage = (p: number) => p === 0;
  const isLastPage = (p: number) => p === pages.length - 1;
  const [pagesTest, setPagesTest] = useState({
    currentPage: 0,
    firstPage: {
      visible: true,
      animate: '',
      reverseAnimation: false,
      page: 0,
    },
    secondPage: {
      visible: false,
      animate: '',
      reverseAnimation: false,
      page: 0,
    },
  });

  const { spokenText, startListening, resetSpokenText } = useSpeechToText();

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    startListening();
  }, []);

  const handleNextPage = () => {
    console.log('IN HANDLE NEXT PAGE');
    resetSpokenText();

    setPagesTest((prev) => {
      if (isLastPage(prev.currentPage)) return prev;

      return {
        currentPage: prev.currentPage + 1,
        firstPage: {
          visible: !prev.firstPage.visible,
          animate: prev.firstPage.animate === 'out' ? 'in' : 'out',
          reverseAnimation: false,
          page: prev.firstPage.visible
            ? prev.firstPage.page
            : prev.currentPage + 1,
        },
        secondPage: {
          visible: !prev.secondPage.visible,
          animate: prev.secondPage.animate === 'in' ? 'out' : 'in',
          reverseAnimation: false,
          page: prev.secondPage.visible
            ? prev.secondPage.page
            : prev.currentPage + 1,
        },
      };
    });
  };

  const handlePrevPage = () => {
    resetSpokenText();

    setPagesTest((prev) => {
      if (isFirstPage(prev.currentPage)) return prev;

      return {
        currentPage: prev.currentPage - 1,
        firstPage: {
          visible: !prev.firstPage.visible,
          animate: prev.firstPage.animate === 'out' ? 'in' : 'out',
          reverseAnimation: true,
          page: prev.firstPage.visible
            ? prev.firstPage.page
            : prev.currentPage - 1,
        },
        secondPage: {
          visible: !prev.secondPage.visible,
          animate: prev.secondPage.animate === 'in' ? 'out' : 'in',
          reverseAnimation: true,
          page: prev.secondPage.visible
            ? prev.secondPage.page
            : prev.currentPage - 1,
        },
      };
    });
  };

  return (
    <>
      <nav className="flex justify-between mb-8 absolute top-0 w-full z10 left-0 p-5 text-2xl">
        <button onClick={handlePrevPage}>◀</button>
        <button onClick={handleNextPage}>▶</button>
      </nav>
      <div
        className={classNames('flex p-16 flex-col w-full h-full', styles.page, {
          [styles.visible]: pagesTest.firstPage.visible,
          [styles.reverseAnimation]: pagesTest.firstPage.reverseAnimation,
          [styles.animateOut]: pagesTest.firstPage.animate === 'out',
          [styles.animateIn]: pagesTest.firstPage.animate === 'in',
        })}
      >
        <Page
          active={pagesTest.firstPage.visible}
          spokenText={spokenText}
          onAllWordsRead={handleNextPage}
          page={pages[pagesTest.firstPage.page]}
        />
      </div>

      <div
        className={classNames('flex p-16 flex-col w-full h-full', styles.page, {
          [styles.visible]: pagesTest.secondPage.visible,
          [styles.reverseAnimation]: pagesTest.secondPage.reverseAnimation,
          [styles.animateOut]: pagesTest.secondPage.animate === 'out',
          [styles.animateIn]:
            pagesTest.secondPage.animate === 'in' ||
            !pagesTest.secondPage.animate,
        })}
      >
        <Page
          active={pagesTest.secondPage.visible}
          spokenText={spokenText}
          onAllWordsRead={handleNextPage}
          page={pages[pagesTest.secondPage.page]}
        />
      </div>
    </>
  );
};

export default StoryPage;
