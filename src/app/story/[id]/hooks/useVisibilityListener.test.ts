import { renderHook, waitFor, act } from '@testing-library/react';
import { useVisibilityListener } from './useVisibilityListener';

describe('useVisibilityListener', () => {
  let mockOnPause: jest.Mock;
  let mockOnResume: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockOnPause = jest.fn().mockResolvedValue(undefined);
    mockOnResume = jest.fn().mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should not setup listeners when isActive is false', () => {
    const addEventListenerSpy = jest.spyOn(document, 'addEventListener');

    renderHook(() =>
      useVisibilityListener({
        isActive: false,
        onPause: mockOnPause,
        onResume: mockOnResume,
      }),
    );

    // Check that visibilitychange wasn't registered
    const visibilityChangeCalls = addEventListenerSpy.mock.calls.filter(
      (call) => call[0] === 'visibilitychange',
    );

    expect(visibilityChangeCalls).toHaveLength(0);
    addEventListenerSpy.mockRestore();
  });

  it('should setup event listeners when isActive is true', () => {
    const documentAddEventListenerSpy = jest.spyOn(
      document,
      'addEventListener',
    );
    const windowAddEventListenerSpy = jest.spyOn(window, 'addEventListener');

    renderHook(() =>
      useVisibilityListener({
        isActive: true,
        onPause: mockOnPause,
        onResume: mockOnResume,
      }),
    );

    expect(documentAddEventListenerSpy).toHaveBeenCalledWith(
      'visibilitychange',
      expect.any(Function),
    );
    expect(windowAddEventListenerSpy).toHaveBeenCalledWith(
      'blur',
      expect.any(Function),
    );
    expect(windowAddEventListenerSpy).toHaveBeenCalledWith(
      'focus',
      expect.any(Function),
    );
    expect(windowAddEventListenerSpy).toHaveBeenCalledWith(
      'pagehide',
      expect.any(Function),
    );

    windowAddEventListenerSpy.mockRestore();
    documentAddEventListenerSpy.mockRestore();
  });

  it('should call onPause when document becomes hidden', async () => {
    renderHook(() =>
      useVisibilityListener({
        isActive: true,
        onPause: mockOnPause,
        onResume: mockOnResume,
      }),
    );

    // Simulate visibility change to hidden
    act(() => {
      Object.defineProperty(document, 'hidden', {
        configurable: true,
        value: true,
      });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await waitFor(() => {
      expect(mockOnPause).toHaveBeenCalled();
    });
  });

  it('should call onResume when document becomes visible', async () => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: false,
    });

    renderHook(() =>
      useVisibilityListener({
        isActive: true,
        onPause: mockOnPause,
        onResume: mockOnResume,
      }),
    );

    // Simulate visibility change to visible
    act(() => {
      Object.defineProperty(document, 'hidden', {
        configurable: true,
        value: false,
      });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(mockOnResume).toHaveBeenCalled();
  });

  it('should call onPause on window blur event', async () => {
    renderHook(() =>
      useVisibilityListener({
        isActive: true,
        onPause: mockOnPause,
        onResume: mockOnResume,
      }),
    );

    act(() => {
      window.dispatchEvent(new Event('blur'));
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(mockOnPause).toHaveBeenCalled();
  });

  it('should call onResume on window focus event', async () => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: false,
    });

    renderHook(() =>
      useVisibilityListener({
        isActive: true,
        onPause: mockOnPause,
        onResume: mockOnResume,
      }),
    );

    act(() => {
      window.dispatchEvent(new Event('focus'));
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(mockOnResume).toHaveBeenCalled();
  });

  it('should call onPause on pagehide event', async () => {
    renderHook(() =>
      useVisibilityListener({
        isActive: true,
        onPause: mockOnPause,
        onResume: mockOnResume,
      }),
    );

    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(mockOnPause).toHaveBeenCalled();
  });

  it('should not call onResume if document is hidden on focus', async () => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: true,
    });

    renderHook(() =>
      useVisibilityListener({
        isActive: true,
        onPause: mockOnPause,
        onResume: mockOnResume,
      }),
    );

    act(() => {
      window.dispatchEvent(new Event('focus'));
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(mockOnResume).not.toHaveBeenCalled();
  });

  it('should cleanup event listeners on unmount', () => {
    const removeDocumentEventListenerSpy = jest.spyOn(
      document,
      'removeEventListener',
    );
    const removeWindowEventListenerSpy = jest.spyOn(
      window,
      'removeEventListener',
    );

    const { unmount } = renderHook(() =>
      useVisibilityListener({
        isActive: true,
        onPause: mockOnPause,
        onResume: mockOnResume,
      }),
    );

    unmount();

    expect(removeDocumentEventListenerSpy).toHaveBeenCalledWith(
      'visibilitychange',
      expect.any(Function),
    );
    expect(removeWindowEventListenerSpy).toHaveBeenCalledWith(
      'blur',
      expect.any(Function),
    );
    expect(removeWindowEventListenerSpy).toHaveBeenCalledWith(
      'focus',
      expect.any(Function),
    );
    expect(removeWindowEventListenerSpy).toHaveBeenCalledWith(
      'pagehide',
      expect.any(Function),
    );

    removeDocumentEventListenerSpy.mockRestore();
    removeWindowEventListenerSpy.mockRestore();
  });

  it('should call onPause on cleanup', async () => {
    const { unmount } = renderHook(() =>
      useVisibilityListener({
        isActive: true,
        onPause: mockOnPause,
        onResume: mockOnResume,
      }),
    );

    act(() => {
      unmount();
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(mockOnPause).toHaveBeenCalled();
  });

  it('should update listeners when isActive changes from false to true', () => {
    const addEventListenerSpy = jest.spyOn(document, 'addEventListener');

    const { rerender } = renderHook(
      ({ isActive }) =>
        useVisibilityListener({
          isActive,
          onPause: mockOnPause,
          onResume: mockOnResume,
        }),
      {
        initialProps: { isActive: false },
      },
    );

    expect(addEventListenerSpy).not.toHaveBeenCalled();

    rerender({ isActive: true });

    expect(addEventListenerSpy).toHaveBeenCalledWith(
      'visibilitychange',
      expect.any(Function),
    );

    addEventListenerSpy.mockRestore();
  });

  it('should update listeners when isActive changes from true to false', () => {
    const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');

    const { rerender } = renderHook(
      ({ isActive }) =>
        useVisibilityListener({
          isActive,
          onPause: mockOnPause,
          onResume: mockOnResume,
        }),
      {
        initialProps: { isActive: true },
      },
    );

    rerender({ isActive: false });

    expect(removeEventListenerSpy).toHaveBeenCalledWith(
      'visibilitychange',
      expect.any(Function),
    );

    removeEventListenerSpy.mockRestore();
  });

  it('should call new onPause callback when it changes', async () => {
    const newMockOnPause = jest.fn().mockResolvedValue(undefined);

    const { rerender } = renderHook(
      ({ onPause }) =>
        useVisibilityListener({
          isActive: true,
          onPause,
          onResume: mockOnResume,
        }),
      {
        initialProps: { onPause: mockOnPause },
      },
    );

    rerender({ onPause: newMockOnPause });

    act(() => {
      window.dispatchEvent(new Event('blur'));
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(newMockOnPause).toHaveBeenCalled();
  });
});
