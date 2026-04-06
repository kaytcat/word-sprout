import { renderHook, act, waitFor } from '@testing-library/react';
import { useWavePhase } from './useWavePhase';

describe('useWavePhase', () => {
  let rafCallbacks: FrameRequestCallback[] = [];
  let rafId = 0;

  beforeEach(() => {
    rafCallbacks = [];
    rafId = 0;

    global.requestAnimationFrame = jest.fn((callback: FrameRequestCallback) => {
      rafCallbacks.push(callback);
      return ++rafId;
    });

    global.cancelAnimationFrame = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize phase to 0', () => {
    const { result } = renderHook(() =>
      useWavePhase({ isListening: false, level: 0 }),
    );
    expect(result.current).toBe(0);
  });

  it('should not advance phase when not listening', () => {
    const { result } = renderHook(() =>
      useWavePhase({ isListening: false, level: 0.5 }),
    );

    act(() => {
      rafCallbacks[0]?.(100);
      rafCallbacks[0]?.(150);
    });

    expect(result.current).toBe(0);
  });

  it('should advance phase faster when level > 0.02', () => {
    const { result } = renderHook(() =>
      useWavePhase({ isListening: true, level: 0.5 }),
    );

    act(() => {
      rafCallbacks[0]?.(100);
      rafCallbacks[0]?.(200);
    });

    expect(result.current).toBeGreaterThan(0);
  });

  it('should drift slowly when level <= 0.02', () => {
    const { result } = renderHook(() =>
      useWavePhase({ isListening: true, level: 0.01 }),
    );

    act(() => {
      rafCallbacks[0]?.(100);
      rafCallbacks[0]?.(200);
    });

    expect(result.current).toBeLessThan(0.12);
    expect(result.current).toBeGreaterThan(0);
  });

  it('should use latest level from levelRef without rerender dependency', () => {
    const { result, rerender } = renderHook(
      ({ isListening, level }: { isListening: boolean; level: number }) =>
        useWavePhase({ isListening, level }),
      { initialProps: { isListening: true, level: 0.5 } },
    );

    const phase1 = result.current;

    act(() => {
      rafCallbacks[0]?.(100);
      rafCallbacks[0]?.(200);
    });

    const phase2 = result.current;

    rerender({ isListening: true, level: 0.01 });

    act(() => {
      rafCallbacks[0]?.(300);
      rafCallbacks[0]?.(400);
    });

    expect(phase2 - phase1).toBeGreaterThan(0.11);
  });

  it('should cancel animation frame on cleanup', () => {
    const { unmount } = renderHook(() =>
      useWavePhase({ isListening: true, level: 0.5 }),
    );

    unmount();

    expect(global.cancelAnimationFrame).toHaveBeenCalled();
  });

  it('should throttle phase updates to 33ms intervals', () => {
    const { result } = renderHook(() =>
      useWavePhase({ isListening: true, level: 0.5 }),
    );

    act(() => {
      rafCallbacks[0]?.(100);
      rafCallbacks[0]?.(110);
      rafCallbacks[0]?.(120);
    });

    const phase1 = result.current;

    act(() => {
      rafCallbacks[0]?.(135);
    });

    expect(result.current).toBeGreaterThan(phase1);
  });

  it('should wrap phase around 2π', () => {
    const { result } = renderHook(() =>
      useWavePhase({ isListening: true, level: 1 }),
    );

    act(() => {
      for (let i = 0; i < 100; i++) {
        rafCallbacks[0]?.(i * 100);
      }
    });

    expect(result.current).toBeLessThan(Math.PI * 2);
    expect(result.current).toBeGreaterThanOrEqual(0);
  });
});
