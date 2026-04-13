import { renderHook, act, waitFor } from '@testing-library/react';
import useSpeechToText from './index';

jest.mock('../useVisibilityListener');

describe('useSpeechToText - Integration Tests', () => {
  // Mock AudioContext and related APIs
  const mockAudioContext = {
    audioWorklet: {
      addModule: jest.fn().mockResolvedValue(undefined),
    },
    close: jest.fn().mockResolvedValue(undefined),
    createMediaStreamSource: jest.fn(),
    state: 'running',
  } as unknown as AudioContext;

  const mockAnalyserNode = {
    connect: jest.fn(),
    fftSize: 2048,
  } as unknown as AnalyserNode;

  const mockWorklet = {
    connect: jest.fn(),
    disconnect: jest.fn(),
    port: {
      onmessage: null,
      postMessage: jest.fn(),
    },
  } as unknown as AudioWorkletNode;

  const mockMediaStream = {
    getTracks: jest.fn(() => [{ kind: 'audio', stop: jest.fn() }]),
  } as unknown as MediaStream;

  const mockSocket: Partial<WebSocket> = {
    close: jest.fn(),
    onmessage: null,
    onopen: null,
    readyState: WebSocket.OPEN,
    send: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock fetch
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: jest.fn().mockResolvedValue({}),
        ok: true,
      }),
    ) as jest.Mock;

    // Reset the getTracks mock to return fresh track objects each time
    mockMediaStream.getTracks = jest.fn(() => [
      {
        kind: 'audio',
        stop: jest.fn(),
      },
    ]) as unknown as () => MediaStreamTrack[];

    // Mock AudioWorkletNode
    (global as { AudioWorkletNode: typeof AudioWorkletNode }).AudioWorkletNode =
      jest.fn(() => mockWorklet);

    // Mock getUserMedia
    Object.defineProperty(global.navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: jest.fn().mockResolvedValue(mockMediaStream),
      },
    });

    // Mock AudioContext creation
    global.AudioContext = jest.fn(() => mockAudioContext);

    // Mock AudioWorkletNode creation
    mockAudioContext.createMediaStreamSource = jest.fn(() => ({
      connect: jest.fn(),
      disconnect: jest.fn(),
    })) as unknown as (stream: MediaStream) => MediaStreamAudioSourceNode;

    mockAudioContext.createAnalyser = jest.fn(() => mockAnalyserNode);

    // Mock WebSocket
    const MockWebSocket = jest.fn(() => mockSocket);
    Object.assign(MockWebSocket, {
      CLOSED: 3,
      CLOSING: 2,
      CONNECTING: 0,
      OPEN: 1,
      prototype: WebSocket.prototype,
    });
    global.WebSocket = MockWebSocket as unknown as typeof WebSocket;

    // Mock AudioWorkletNode
    mockAudioContext.audioWorklet.addModule = jest
      .fn()
      .mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useSpeechToText());

    expect(result.current).toMatchObject({
      analyser: null,
      isListening: false,
      spokenText: [],
    });
    expect(typeof result.current.startListening).toBe('function');
    expect(typeof result.current.forceStopListening).toBe('function');
  });

  it('should request microphone access when starting to listen', async () => {
    const { result } = renderHook(() => useSpeechToText());

    await act(async () => {
      await result.current.startListening();
    });

    expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalledWith({
      audio: {
        autoGainControl: true,
        echoCancellation: true,
        noiseSuppression: false,
      },
    });
  });

  it('should setup audio context and analyser', async () => {
    const { result } = renderHook(() => useSpeechToText());

    await act(async () => {
      await result.current.startListening();
    });

    // Give React time to update state
    await waitFor(() => {
      expect(result.current.analyser).not.toBeNull();
    });

    expect(result.current.analyser).toEqual(mockAnalyserNode);
  });

  it('should create WebSocket connection and setup event handlers', async () => {
    const { result } = renderHook(() => useSpeechToText());

    await act(async () => {
      await result.current.startListening();
    });

    expect(WebSocket).toHaveBeenCalled();
    expect(mockSocket.onopen).toBeDefined();
    expect(mockSocket.onmessage).toBeDefined();
  });

  it('should prevent duplicate initialization', async () => {
    const { result } = renderHook(() => useSpeechToText());

    await act(async () => {
      await result.current.startListening();
    });

    const firstCallCount = (navigator.mediaDevices.getUserMedia as jest.Mock)
      .mock.calls.length;

    await act(async () => {
      await result.current.startListening();
    });

    expect(
      (navigator.mediaDevices.getUserMedia as jest.Mock).mock.calls.length,
    ).toBe(firstCallCount);
  });

  it('should cleanup audio resources on stop', async () => {
    const { result } = renderHook(() => useSpeechToText());

    await act(async () => {
      await result.current.startListening();
    });

    await act(async () => {
      await result.current.forceStopListening();
    });

    expect(mockAudioContext.close).toHaveBeenCalled();
    expect(mockSocket.close).toHaveBeenCalled();
    expect(result.current.isListening).toBe(false);
  });

  it('should handle getUserMedia errors gracefully', async () => {
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const error = new DOMException('Permission denied', 'NotAllowedError');

    (navigator.mediaDevices.getUserMedia as jest.Mock).mockRejectedValueOnce(
      error,
    );

    const { result } = renderHook(() => useSpeechToText());

    await act(async () => {
      await result.current.startListening();
    });

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Microphone access error:',
      error,
    );
    expect(result.current.isListening).toBe(true);

    consoleErrorSpy.mockRestore();
  });

  it('should reset spoken text', async () => {
    const { result } = renderHook(() => useSpeechToText());

    await act(async () => {
      await result.current.startListening();
    });

    act(() => {
      result.current.resetSpokenText();
    });

    expect(result.current.spokenText).toEqual([]);
  });
});
