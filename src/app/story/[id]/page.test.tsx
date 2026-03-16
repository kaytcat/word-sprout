import { screen, render, waitFor, act } from '@testing-library/react';
import { PageStoreProvider } from '@/app/providers/pages-store-provider';
import useSpeechToText from './hooks/useSpeechToText';

import StoryPage from './page';

jest.mock('./hooks/useSpeechToText');
const mockedUseSpeechToText = useSpeechToText as jest.MockedFunction<
  typeof useSpeechToText
>;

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
  beforeEach(() => {
    jest.useFakeTimers();
    mockedUseSpeechToText.mockReturnValue({
      analyser: null,
      forceStopListening: jest.fn(),
      isListening: false,
      resetSpokenText: jest.fn(),
      spokenText: [],
      startListening: jest.fn(),
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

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

  it('increments to next page when page is read', async () => {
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

    mockedUseSpeechToText.mockReturnValue({
      analyser: null,
      forceStopListening: jest.fn(),
      isListening: false,
      resetSpokenText: jest.fn(),
      spokenText: ['the', 'dog', 'is', 'big'],
      startListening: jest.fn(),
    });

    await act(async () => {
      render(
        <PageStoreProvider>
          {await StoryPage({ params: { id: 'the-big-dog' } })}
        </PageStoreProvider>,
      );
    });

    await waitFor(() => {
      const lastWord = screen.queryAllByText('big.');
      expect(lastWord[1]).toBeInTheDocument();
      expect(Object.values(lastWord[1].classList).join('')).toContain(
        '--accent-primary',
      );
    });

    await act(async () => {
      jest.advanceTimersByTime(1500);
    });

    await waitFor(() => {
      expect(screen.queryByTestId('success')).toBeInTheDocument();
    });

    // Wait for success animation to complete
    act(() => {
      jest.advanceTimersByTime(3000);
    });

    // Wait for next page to animate in
    jest.advanceTimersToNextFrame();

    await waitFor(() => {
      // Second page text should be visible
      expect(screen.queryByText('pit.')).toBeInTheDocument();
    });
  });

  it('increments to next page when next page is clicked', async () => {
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

    const nextButton = screen.getByLabelText('Next page');

    act(() => {
      nextButton.click();
    });

    // // Wait for success animation to complete
    act(() => {
      jest.advanceTimersByTime(3000);
    });

    // Wait for next page to animate in
    jest.advanceTimersToNextFrame();

    await waitFor(() => {
      // Second page text should be visible
      expect(screen.queryByText('pit.')).toBeInTheDocument();
    });
  });
});
