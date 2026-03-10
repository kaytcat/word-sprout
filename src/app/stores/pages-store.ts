import { createStore } from 'zustand/vanilla';

export type PageState = {
  activeSlot: 'A' | 'B';
  animationState: 'idle' | 'animating';
  currentPage: number;
  direction: 'next' | 'prev';
  isFirstPage: boolean;
  isLastPage: boolean;
  prevPage: number;
  readingState: 'completed' | 'reading';
  totalPages: number;
};

export type PageActions = {
  decrementPage: () => void;
  incrementPage: () => void;
  finishAnimation: () => void;
  restart: () => void;
  setReadingState: (state: 'completed' | 'reading') => void;
  setTotalPages: (total: number) => void;
};

export type PageStore = PageState & PageActions;

export const defaultInitState: PageState = {
  activeSlot: 'A',
  animationState: 'idle',
  currentPage: 0,
  direction: 'next',
  isFirstPage: true,
  isLastPage: false,
  prevPage: 0,
  readingState: 'reading',
  totalPages: 0,
};

export const createStoryStore = (initState: PageState = defaultInitState) => {
  return createStore<PageStore>()((set, get) => ({
    ...initState,
    setTotalPages: (total) => {
      const state = get();

      set({
        totalPages: total,
        isFirstPage: state.currentPage === 0,
        isLastPage: state.currentPage === total - 1,
      });
    },
    restart: () => {
      set(defaultInitState);
    },
    setReadingState: (state) => {
      set({ readingState: state });
    },
    incrementPage: () => {
      const state = get();
      const nextPage = state.currentPage + 1;

      if (state.animationState === 'animating') return;

      if (state.currentPage >= state.totalPages) return;

      set({
        animationState: 'animating',
        activeSlot: state.activeSlot === 'A' ? 'B' : 'A',
        currentPage: nextPage,
        direction: 'next',
        isFirstPage: nextPage === 0,
        isLastPage: nextPage === state.totalPages - 1,
        prevPage: state.currentPage,
        readingState: 'reading',
      });
    },

    decrementPage: () => {
      const state = get();
      const nextPage = state.currentPage - 1;

      if (state.animationState === 'animating') return;

      if (state.currentPage <= 0) return;

      set({
        activeSlot: state.activeSlot === 'A' ? 'B' : 'A',
        animationState: 'animating',
        currentPage: nextPage,
        direction: 'prev',
        isFirstPage: nextPage === 0,
        isLastPage: nextPage === state.totalPages - 1,
        prevPage: state.currentPage,
        readingState: 'reading',
      });
    },

    finishAnimation: () => {
      set({
        animationState: 'idle',
      });
    },
  }));
};
