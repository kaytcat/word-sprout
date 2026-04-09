import { renderHook, act } from '@testing-library/react';
import { useMicrophoneVisualizer } from './useMicrophoneVisualizer';

describe('useMicrophoneVisualizer', () => {
  let mockAnalyser: AnalyserNode;
  let getByteTimeDomainDataSpy: jest.Mock;

  beforeEach(() => {
    // Mock the AnalyserNode
    getByteTimeDomainDataSpy = jest.fn();
    mockAnalyser = {
      fftSize: 2048,
      getByteTimeDomainData: getByteTimeDomainDataSpy,
    } as unknown as AnalyserNode;

    // Mock requestAnimationFrame
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  it('should return 0 when analyser is null', () => {
    const { result } = renderHook(() => useMicrophoneVisualizer(null));
    expect(result.current).toBe(0);
  });

  it('should initialize with level 0', () => {
    const { result } = renderHook(() => useMicrophoneVisualizer(mockAnalyser));
    expect(result.current).toBe(0);
  });

  it('should calculate level from analyser data', () => {
    // Mock silent audio (all values at 128, which is neutral)
    const silentData = new Uint8Array(2048).fill(128);
    getByteTimeDomainDataSpy.mockImplementation((array: Uint8Array) => {
      array.set(silentData);
    });

    const { result } = renderHook(() => useMicrophoneVisualizer(mockAnalyser));

    act(() => {
      jest.advanceTimersByTime(80);
    });

    expect(result.current).toBe(0);
  });

  it('should calculate increased level with loud audio', () => {
    // Mock loud audio (values oscillate between 0 and 255)
    getByteTimeDomainDataSpy.mockImplementation((array: Uint8Array) => {
      for (let i = 0; i < array.length; i++) {
        array[i] = i % 2 === 0 ? 255 : 0;
      }
    });

    const { result } = renderHook(() => useMicrophoneVisualizer(mockAnalyser));

    act(() => {
      jest.advanceTimersByTime(80);
    });

    expect(result.current).toBeGreaterThan(0);
    expect(result.current).toBeLessThanOrEqual(1);
  });

  it('should respect UPDATE_INTERVAL and not update too frequently', () => {
    getByteTimeDomainDataSpy.mockImplementation((array: Uint8Array) => {
      array.fill(200);
    });

    const { result, rerender } = renderHook(() =>
      useMicrophoneVisualizer(mockAnalyser),
    );

    act(() => {
      jest.advanceTimersByTime(40);
    });
    const firstLevel = result.current;

    act(() => {
      jest.advanceTimersByTime(30);
      rerender();
    });

    expect(result.current).toBe(firstLevel);

    act(() => {
      jest.advanceTimersByTime(20);
      rerender();
    });

    expect(getByteTimeDomainDataSpy.call.length).toBeGreaterThan(0);
  });

  it('should clamp level between 0 and 1', () => {
    // Mock very loud audio
    getByteTimeDomainDataSpy.mockImplementation((array: Uint8Array) => {
      for (let i = 0; i < array.length; i++) {
        array[i] = i % 2 === 0 ? 255 : 0;
      }
    });

    const { result } = renderHook(() => useMicrophoneVisualizer(mockAnalyser));

    act(() => {
      jest.advanceTimersByTime(100);
    });

    expect(result.current).toBeLessThanOrEqual(1);
    expect(result.current).toBeGreaterThanOrEqual(0);
  });

  it('should cancel animation frame on unmount', () => {
    const cancelAnimationFrameSpy = jest.spyOn(window, 'cancelAnimationFrame');

    getByteTimeDomainDataSpy.mockImplementation((array: Uint8Array) => {
      array.fill(128);
    });

    const { unmount } = renderHook(() => useMicrophoneVisualizer(mockAnalyser));

    act(() => {
      jest.advanceTimersByTime(80);
    });

    unmount();

    expect(cancelAnimationFrameSpy).toHaveBeenCalled();
    cancelAnimationFrameSpy.mockRestore();
  });

  it('should handle analyser changes', () => {
    const { rerender } = renderHook(
      ({ analyser }: { analyser: AnalyserNode | null }) =>
        useMicrophoneVisualizer(analyser),
      { initialProps: { analyser: mockAnalyser as AnalyserNode | null } },
    );

    act(() => {
      jest.advanceTimersByTime(80);
    });

    rerender({ analyser: null });

    act(() => {
      jest.advanceTimersByTime(80);
    });

    const callCount = getByteTimeDomainDataSpy.mock.calls.length;
    rerender({ analyser: null });

    act(() => {
      jest.advanceTimersByTime(80);
    });

    expect(getByteTimeDomainDataSpy.mock.calls.length).toBe(callCount);
  });
});
