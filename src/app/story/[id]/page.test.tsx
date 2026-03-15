import { screen, render, waitFor, act } from '@testing-library/react';
import { PageStoreProvider } from '@/app/providers/pages-store-provider';
import { useSpeechToTextReturn } from './hooks/useSpeechToText';

import StoryPage from './page';

jest.mock('./hooks/useSpeechToText', () =>
  jest.fn(
    (): useSpeechToTextReturn => ({
      analyser: null,
      forceStopListening: jest.fn(),
      isListening: false,
      resetSpokenText: jest.fn(),
      spokenText: [],
      startListening: jest.fn(),
    }),
  ),
);

// Mock Next.js router
jest.mock('next/navigation', () => ({
  usePathname: () => '/story/the-big-dog',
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

describe('Story Page', () => {
  it('renders with Suspense fallback', async () => {
    await act(async () => {
      render(
        <PageStoreProvider>
          {await StoryPage({ params: { id: 'the-big-dog' } })}
        </PageStoreProvider>,
      );
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).not.toBeInTheDocument();
      expect(screen.queryByTestId('story-card')).toBeInTheDocument();
    });
  });

  it('displays story content after loading', async () => {
    await act(async () => {
      render(
        <PageStoreProvider>
          {await StoryPage({ params: { id: 'the-big-dog' } })}
        </PageStoreProvider>,
      );
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).not.toBeInTheDocument();
      expect(screen.queryByTestId('story-card')).toBeInTheDocument();
    });

    expect(screen.getByTestId('animation-svg-active')).toBeInTheDocument();
    expect(screen.getByText('The')).toBeInTheDocument();
    expect(screen.getByText('dog')).toBeInTheDocument();
    expect(screen.getByText('is')).toBeInTheDocument();
    expect(screen.getByText('big.')).toBeInTheDocument();
  });

  it('renders wave bar with quiet mode', async () => {
    await act(async () => {
      render(
        <PageStoreProvider>
          {await StoryPage({ params: { id: 'the-big-dog' } })}
        </PageStoreProvider>,
      );
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).not.toBeInTheDocument();
      expect(screen.queryByTestId('story-card')).toBeInTheDocument();
    });

    screen.debug();
    const waveBar = screen.getByTestId('wave-bar');
    const waveBars = waveBar.querySelectorAll('div');

    expect(waveBar).toBeInTheDocument();
    expect(waveBars.length).toBe(24);
    expect(waveBars[0].classList).toContain('quiet');
  });

  it('renders the default story controls', async () => {
    await act(async () => {
      render(
        <PageStoreProvider>
          {await StoryPage({ params: { id: 'the-big-dog' } })}
        </PageStoreProvider>,
      );
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).not.toBeInTheDocument();
      expect(screen.queryByTestId('story-card')).toBeInTheDocument();
    });

    expect(
      screen.getByRole('navigation', { name: /story controls/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Back to stories')).toBeInTheDocument();
    expect(screen.getByLabelText('Resume microphone')).toBeInTheDocument();
  });

  it('renders the default story controls', async () => {
    await act(async () => {
      render(
        <PageStoreProvider>
          {await StoryPage({ params: { id: 'the-big-dog' } })}
        </PageStoreProvider>,
      );
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading-skeleton')).not.toBeInTheDocument();
      expect(screen.queryByTestId('story-card')).toBeInTheDocument();
    });

    expect(
      screen.getByRole('navigation', { name: /story controls/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Back to stories')).toBeInTheDocument();
    expect(screen.getByLabelText('Resume microphone')).toBeInTheDocument();
  });
});
