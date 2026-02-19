'use client';

import { type ReactNode, createContext, useState, useContext } from 'react';
import { useStore } from 'zustand';

import { type PageStore, createStoryStore } from '@/stores/pages-store';

export type PageStoreApi = ReturnType<typeof createStoryStore>;

export const PageStoreContext = createContext<PageStoreApi | undefined>(
  undefined,
);

export interface PageStoreProviderProps {
  children: ReactNode;
}

export const PageStoreProvider = ({ children }: PageStoreProviderProps) => {
  const [store] = useState(() => createStoryStore());
  return (
    <PageStoreContext.Provider value={store}>
      {children}
    </PageStoreContext.Provider>
  );
};

export const usePageStore = <T,>(selector: (store: PageStore) => T): T => {
  const pageStoreContext = useContext(PageStoreContext);
  if (!pageStoreContext) {
    throw new Error(`usePageStore must be used within PageStoreProvider`);
  }

  return useStore(pageStoreContext, selector);
};
