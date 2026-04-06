import { screen, render, waitFor, act } from '@testing-library/react';
import { PageStoreProvider } from '@/app/providers/pages-store-provider';
import getStories from '@/lib/stories/getStories';
import { StoryItem } from '@/lib/stories/types';
import StoriesPage from './page';

jest.mock('node:fs/promises');
jest.mock('node:path', () => ({
  join: jest.fn(() => '/mock/path/to/index.json'),
}));

jest.mock('@/lib/stories/getStories');

jest.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({
    back: jest.fn(),
    forward: jest.fn(),
    prefetch: jest.fn(),
    push: jest.fn(),
    refresh: jest.fn(),
    replace: jest.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
}));

const stories = [
  { id: '1', label: 'Story label', src: '', title: 'Story 1' },
  { id: '2', label: 'Story label', src: '', title: 'Story 2' },
];

describe('Story Page', () => {
  beforeEach(() => {
    const mockStories: StoryItem[] = stories;

    // Mock getStories with 100ms delay
    (getStories as jest.Mock).mockImplementation(
      () =>
        new Promise((resolve) => setTimeout(() => resolve(mockStories), 100)),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders with Suspense fallback', async () => {
    await act(async () => {
      render(<PageStoreProvider>{await StoriesPage()}</PageStoreProvider>);
    });

    expect(screen.queryByText('Stories')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).not.toBeInTheDocument();
    });
  });

  it('displays stories after loading', async () => {
    const firstStory = stories[0];
    await act(async () => {
      render(<PageStoreProvider>{await StoriesPage()}</PageStoreProvider>);
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).not.toBeInTheDocument();
      expect(
        screen.queryByTestId(`story-${firstStory.id}`),
      ).toBeInTheDocument();
    });

    expect(
      screen.getByTestId(`story-${firstStory.id}-svg`),
    ).toBeInTheDocument();
    expect(screen.getByText('Story 1')).toBeInTheDocument();
  });
});
