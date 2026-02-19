import { createStore } from 'zustand/vanilla';

export type PageState = {
  readingState: 'completed' | 'reading';
  prevPage: number;
  animationState: 'idle' | 'animating';
  activeSlot: 'A' | 'B';
  currentPage: number;
  direction: 'next' | 'prev';
};

export type PageActions = {
  decrementPage: () => void;
  incrementPage: () => void;
  finishAnimation: () => void;
  restart: () => void;
  setReadingState: (state: 'completed' | 'reading') => void;
};

export type PageStore = PageState & PageActions;

export const defaultInitState: PageState = {
  readingState: 'reading',
  prevPage: 0,
  animationState: 'idle',
  activeSlot: 'A',
  currentPage: 0,
  direction: 'next',
};

export const createStoryStore = (initState: PageState = defaultInitState) => {
  return createStore<PageStore>()((set, get) => ({
    ...initState,
    restart: () => {
      set(defaultInitState);
    },
    setReadingState: (state) => {
      set({ readingState: state });
    },
    incrementPage: () => {
      const state = get();
      if (state.animationState === 'animating') return;

      set({
        readingState: 'reading',
        animationState: 'animating',
        prevPage: state.currentPage,
        currentPage: state.currentPage + 1,
        activeSlot: state.activeSlot === 'A' ? 'B' : 'A',
        direction: 'next',
      });
    },

    decrementPage: () => {
      const state = get();
      if (state.animationState === 'animating') return;

      set({
        readingState: 'reading',
        animationState: 'animating',
        prevPage: state.currentPage,
        currentPage: state.currentPage - 1,
        activeSlot: state.activeSlot === 'A' ? 'B' : 'A',
        direction: 'prev',
      });
    },

    finishAnimation: () => {
      set({
        animationState: 'idle',
      });
    },
  }));
};
