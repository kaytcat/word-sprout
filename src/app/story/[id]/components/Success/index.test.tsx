import { render, screen } from '@testing-library/react';
import * as svgatorModule from '@/app/hooks/useSvgatorAnimation';
import * as pageStoreModule from '@/app/providers/pages-store-provider';
import { PageStore } from '@/app/stores/pages-store';
import Success from './index';

jest.mock('@/app/hooks/useSvgatorAnimation');
jest.mock('@/app/providers/pages-store-provider');
jest.mock('@/components/AnimationSvg', () => {
  return function MockAnimationSvg({
    id,
    name,
    label,
  }: {
    id: string;
    name: string;
    label: string;
    styles: Record<string, string>;
  }) {
    return (
      <div
        data-testid={`animation-svg-${id}`}
        data-name={name}
        data-label={label}
      >
        Animation: {name}
      </div>
    );
  };
});

describe('Success', () => {
  const mockIncrementPage = jest.fn();
  const mockUseSvgatorAnimation = jest.fn();
  let mockUsePageStore: jest.SpyInstance;

  const defaultMockState: PageStore = {
    activeSlot: 'A',
    animationState: 'idle',
    currentPage: 0,
    decrementPage: jest.fn(),
    direction: 'next',
    finishAnimation: jest.fn(),
    incrementPage: mockIncrementPage,
    isFirstPage: true,
    isLastPage: false,
    prevPage: 0,
    readingState: 'reading',
    restart: jest.fn(),
    setReadingState: jest.fn(),
    setTotalPages: jest.fn(),
    totalPages: 0,
  };

  const mockPageStore = (overrides?: Partial<PageStore>) => {
    mockUsePageStore.mockImplementation((selector) =>
      selector({
        ...defaultMockState,
        ...overrides,
      }),
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();

    mockUsePageStore = jest.spyOn(pageStoreModule, 'usePageStore');
    (svgatorModule.default as jest.Mock) = mockUseSvgatorAnimation;

    mockPageStore();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    mockUsePageStore.mockRestore();
  });

  it('should render the success component', () => {
    render(<Success />);
    expect(screen.getByTestId('success')).toBeInTheDocument();
  });

  it('should render animation svg with correct props when not last page', () => {
    render(<Success />);
    const animationSvg = screen.getByTestId('animation-svg-success');
    expect(animationSvg).toHaveAttribute('data-name', 'success');
    expect(animationSvg).toHaveAttribute('data-label', 'success');
  });

  it('should render final-success animation when is last page', () => {
    mockPageStore({ isLastPage: true });

    render(<Success />);
    const animationSvg = screen.getByTestId('animation-svg-success');
    expect(animationSvg).toHaveAttribute('data-name', 'final-success');
  });

  it('should display "Great job!" text when is last page', () => {
    mockPageStore({ isLastPage: true });

    render(<Success />);
    expect(screen.getByText('Great job!')).toBeInTheDocument();
  });

  it('should not display "Great job!" text when not last page', () => {
    render(<Success />);
    expect(screen.queryByText('Great job!')).not.toBeInTheDocument();
  });

  it('should call incrementPage after 1500ms', () => {
    render(<Success />);
    expect(mockIncrementPage).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1500);
    expect(mockIncrementPage).toHaveBeenCalledTimes(1);
  });

  it('should clear timeout on unmount', () => {
    const { unmount } = render(<Success />);
    jest.advanceTimersByTime(500);
    unmount();
    jest.advanceTimersByTime(1000);

    expect(mockIncrementPage).not.toHaveBeenCalled();
  });

  it('should call useSvgatorAnimation with correct props', () => {
    render(<Success />);
    expect(mockUseSvgatorAnimation).toHaveBeenCalledWith({
      animateOn: 'load',
      id: 'success',
    });
  });

  it('should apply final style class when is last page', () => {
    mockPageStore({ isLastPage: true });

    render(<Success />);
    const successDiv = screen.getByTestId('success');
    expect(successDiv.className).toContain('final');
  });

  it('should not apply final style class when not last page', () => {
    render(<Success />);
    const successDiv = screen.getByTestId('success');
    expect(successDiv.className).not.toContain('final');
  });
});
