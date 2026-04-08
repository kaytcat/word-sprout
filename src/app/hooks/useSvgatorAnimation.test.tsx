import { renderHook, act, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import useSvgatorAnimation from './useSvgatorAnimation';

const pushSpy = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({
    push: pushSpy,
  })),
}));

// Mock SvgatorPlayer
interface MockSvgatorPlayer {
  play: jest.Mock;
  pause: jest.Mock;
  stop: jest.Mock;
  restart: jest.Mock;
  seek: jest.Mock;
  currentTime: number;
  ready: jest.Mock;
}

describe('useSvgatorAnimation', () => {
  let mockSvgObject: HTMLObjectElement;
  let playerMock: MockSvgatorPlayer;

  beforeEach(() => {
    jest.useFakeTimers();
    document.body.innerHTML = '';
    mockSvgObject = document.createElement('object') as HTMLObjectElement;
    mockSvgObject.setAttribute('id', 'test-svg');

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

    const svgDoc = document;
    svgDoc.body.appendChild(svg);

    playerMock = {
      currentTime: 0,
      pause: jest.fn(),
      play: jest.fn(),
      ready: jest.fn(),
      restart: jest.fn(),
      seek: jest.fn(),
      stop: jest.fn(),
    };
    const readyMock = jest.fn((cb) => cb(playerMock));
    Object.defineProperty(svg, 'svgatorPlayer', {
      configurable: true,
      value: {
        ready: readyMock,
      },
      writable: true,
    });

    Object.defineProperty(mockSvgObject, 'contentDocument', {
      configurable: true,
      value: svgDoc,
      writable: true,
    });

    document.body.appendChild(mockSvgObject);
  });

  afterAll(() => {
    document.body.removeChild(mockSvgObject);
  });

  it('should return an object with animate function', () => {
    const { result } = renderHook(() =>
      useSvgatorAnimation({ id: 'test-svg' }),
    );

    expect(result.current).toHaveProperty('animate');
    expect(typeof result.current.animate).toBe('function');
  });

  it('should call player.play() when animateOn is load', async () => {
    renderHook(() =>
      useSvgatorAnimation({ animateOn: 'load', id: 'test-svg' }),
    );

    const event = new Event('load');
    mockSvgObject.dispatchEvent(event);

    expect(playerMock.seek).toHaveBeenCalledWith(0);
    expect(playerMock.play).toHaveBeenCalled();
  });

  it('should pause animation at specified pauseAt time', async () => {
    renderHook(() =>
      useSvgatorAnimation({
        animateOn: 'load',
        id: 'test-svg',
        pauseAt: 2,
      }),
    );

    expect(playerMock.play).toHaveBeenCalled();

    jest.advanceTimersToNextFrame();
    playerMock.currentTime = 1;
    jest.advanceTimersToNextFrame();
    playerMock.currentTime = 2.5;

    await waitFor(() => {
      expect(playerMock.pause).toHaveBeenCalled();
    });
  });

  it('should call player.restart() when animate function is called', async () => {
    const { result } = renderHook(() =>
      useSvgatorAnimation({ animateOn: 'load', id: 'test-svg' }),
    );

    expect(playerMock.play).toHaveBeenCalled();

    act(() => {
      result.current.animate();
    });

    expect(playerMock.restart).toHaveBeenCalled();
  });

  it('should play animation on resume prop change', async () => {
    const { rerender } = renderHook(
      ({ resume }) =>
        useSvgatorAnimation({
          animateOn: 'load',
          id: 'test-svg',
          pauseAt: 1,
          resume,
        }),
      { initialProps: { resume: false } },
    );

    expect(playerMock.seek).toHaveBeenCalled();
    playerMock.currentTime = 2.5;

    rerender({ resume: true });

    await waitFor(() => {
      expect(playerMock.play).toHaveBeenCalled();
    });
  });

  it('should navigate when onClick is triggered', async () => {
    const user = userEvent.setup();
    // Simulate click handler being called
    const svg = mockSvgObject.contentDocument?.querySelector('svg');

    if (!svg) {
      throw new Error('SVG element not found');
    }

    const spy = jest.spyOn(svg as SVGSVGElement, 'addEventListener');
    renderHook(() =>
      useSvgatorAnimation({
        id: 'test-svg',
        onClick: '/stories',
      }),
    );

    expect(spy).toHaveBeenCalledWith('click', expect.any(Function));
    expect(svg.style.cursor).toBe('pointer');

    user.click(svg);

    await waitFor(() => {
      expect(pushSpy).toHaveBeenCalledWith('/stories');
    });
  });

  it('should play animation on mouse enter', async () => {
    renderHook(() =>
      useSvgatorAnimation({ animateOn: 'hover', id: 'test-svg' }),
    );

    fireEvent.mouseEnter(mockSvgObject);

    expect(playerMock.play).toHaveBeenCalled();
  });

  it('should stop animation on mouse leave', async () => {
    renderHook(() =>
      useSvgatorAnimation({ animateOn: 'hover', id: 'test-svg' }),
    );

    fireEvent.mouseLeave(mockSvgObject);

    expect(playerMock.stop).toHaveBeenCalled();
  });

  it('shouldnt do anything if id is not found', () => {
    renderHook(() =>
      useSvgatorAnimation({ animateOn: 'hover', id: 'non-existent-id' }),
    );

    expect(playerMock.play).not.toHaveBeenCalled();
  });

  it('should clean up event listeners on unmount', async () => {
    const spyOnAddEvent = jest.spyOn(
      mockSvgObject as HTMLObjectElement,
      'addEventListener',
    );
    const spyOnRemoveEvent = jest.spyOn(
      mockSvgObject as HTMLObjectElement,
      'removeEventListener',
    );

    const { unmount } = renderHook(() =>
      useSvgatorAnimation({ animateOn: 'hover', id: 'test-svg' }),
    );

    expect(spyOnAddEvent).toHaveBeenCalledWith(
      'mouseenter',
      expect.any(Function),
    );
    expect(spyOnAddEvent).toHaveBeenCalledWith(
      'mouseleave',
      expect.any(Function),
    );

    unmount();

    expect(spyOnRemoveEvent).toHaveBeenCalledWith(
      'mouseenter',
      expect.any(Function),
    );
    expect(spyOnRemoveEvent).toHaveBeenCalledWith(
      'mouseleave',
      expect.any(Function),
    );
  });
});
