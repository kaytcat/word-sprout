import { batchAudioChunks } from '../utils/batchAudioChunks';
import { attachBatchedWorkletMessageHandler } from './attachBatchedWorkletMessageHandler';

jest.mock('../utils/batchAudioChunks');

describe('attachBatchedWorkletMessageHandler', () => {
  let mockWorklet: AudioWorkletNode;
  let mockOnMessage: jest.Mock;
  let floatQueueRef: React.RefObject<Float32Array[]>;
  let queuedSamplesRef: React.RefObject<number>;

  beforeEach(() => {
    jest.clearAllMocks();

    floatQueueRef = { current: [] };
    queuedSamplesRef = { current: 0 };
    mockOnMessage = jest.fn();

    mockWorklet = {
      port: {
        onmessage: null,
        postMessage: jest.fn(),
      },
    } as unknown as AudioWorkletNode;

    (batchAudioChunks as jest.Mock).mockReturnValue(undefined);
  });

  it('should attach a message handler to the worklet port', () => {
    attachBatchedWorkletMessageHandler({
      floatQueueRef,
      onMessage: mockOnMessage,
      queuedSamplesRef,
      worklet: mockWorklet,
    });

    expect(mockWorklet.port.onmessage).not.toBeNull();
    expect(typeof mockWorklet.port.onmessage).toBe('function');
  });

  it('should call batchAudioChunks when receiving a message', () => {
    attachBatchedWorkletMessageHandler({
      floatQueueRef,
      onMessage: mockOnMessage,
      queuedSamplesRef,
      worklet: mockWorklet,
    });

    const mockEvent = new MessageEvent('message', {
      data: { samples: new Float32Array(320) },
    });

    mockWorklet.port.onmessage?.(mockEvent);

    expect(batchAudioChunks).toHaveBeenCalledWith({
      event: mockEvent,
      floatQueueRef,
      queuedSamplesRef,
    });
  });

  it('should call onMessage with the batched audio result', () => {
    const mockAudioBuffer = new ArrayBuffer(2560);
    (batchAudioChunks as jest.Mock).mockReturnValue(mockAudioBuffer);

    attachBatchedWorkletMessageHandler({
      floatQueueRef,
      onMessage: mockOnMessage,
      queuedSamplesRef,
      worklet: mockWorklet,
    });

    const mockEvent = new MessageEvent('message', {
      data: { samples: new Float32Array(320) },
    });

    mockWorklet.port.onmessage?.(mockEvent);

    expect(mockOnMessage).toHaveBeenCalledWith(mockAudioBuffer);
  });

  it('should call onMessage with undefined when batching returns undefined', () => {
    (batchAudioChunks as jest.Mock).mockReturnValue(undefined);

    attachBatchedWorkletMessageHandler({
      floatQueueRef,
      onMessage: mockOnMessage,
      queuedSamplesRef,
      worklet: mockWorklet,
    });

    const mockEvent = new MessageEvent('message', {
      data: { samples: new Float32Array(320) },
    });

    mockWorklet.port.onmessage?.(mockEvent);

    expect(mockOnMessage).toHaveBeenCalledWith(undefined);
  });

  it('should handle multiple messages in sequence', () => {
    attachBatchedWorkletMessageHandler({
      floatQueueRef,
      onMessage: mockOnMessage,
      queuedSamplesRef,
      worklet: mockWorklet,
    });

    const mockEvent1 = new MessageEvent('message', {
      data: { samples: new Float32Array(320) },
    });

    const mockEvent2 = new MessageEvent('message', {
      data: { samples: new Float32Array(320) },
    });

    mockWorklet.port.onmessage?.(mockEvent1);
    expect(mockOnMessage).toHaveBeenCalledTimes(1);

    mockWorklet.port.onmessage?.(mockEvent2);
    expect(mockOnMessage).toHaveBeenCalledTimes(2);
  });

  it('should pass refs correctly to batchAudioChunks', () => {
    const customFloatQueueRef = { current: [new Float32Array(100)] };
    const customQueuedSamplesRef = { current: 100 };

    attachBatchedWorkletMessageHandler({
      floatQueueRef: customFloatQueueRef,
      onMessage: mockOnMessage,
      queuedSamplesRef: customQueuedSamplesRef,
      worklet: mockWorklet,
    });

    const mockEvent = new MessageEvent('message', {
      data: { samples: new Float32Array(320) },
    });

    mockWorklet.port.onmessage?.(mockEvent);

    expect(batchAudioChunks).toHaveBeenCalledWith({
      event: mockEvent,
      floatQueueRef: customFloatQueueRef,
      queuedSamplesRef: customQueuedSamplesRef,
    });
  });

  it('should not call onMessage if worklet.port.onmessage is not called', () => {
    attachBatchedWorkletMessageHandler({
      floatQueueRef,
      onMessage: mockOnMessage,
      queuedSamplesRef,
      worklet: mockWorklet,
    });

    expect(mockOnMessage).not.toHaveBeenCalled();
  });

  it('should handle errors in batchAudioChunks gracefully', () => {
    const error = new Error('Batch error');
    (batchAudioChunks as jest.Mock).mockImplementation(() => {
      throw error;
    });

    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    attachBatchedWorkletMessageHandler({
      floatQueueRef,
      onMessage: mockOnMessage,
      queuedSamplesRef,
      worklet: mockWorklet,
    });

    const mockEvent = new MessageEvent('message', {
      data: { samples: new Float32Array(320) },
    });

    // Should not throw - error is caught
    expect(() => {
      mockWorklet.port.onmessage?.(mockEvent);
    }).not.toThrow();

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error batching audio chunks:',
      error,
    );

    consoleErrorSpy.mockRestore();
  });

  it('should continue processing messages after an error', () => {
    const error = new Error('Batch error');
    (batchAudioChunks as jest.Mock).mockImplementationOnce(() => {
      throw error;
    });

    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    attachBatchedWorkletMessageHandler({
      floatQueueRef,
      onMessage: mockOnMessage,
      queuedSamplesRef,
      worklet: mockWorklet,
    });

    const mockEvent1 = new MessageEvent('message', {
      data: { samples: new Float32Array(320) },
    });

    const mockEvent2 = new MessageEvent('message', {
      data: { samples: new Float32Array(320) },
    });

    // First message throws
    mockWorklet.port.onmessage?.(mockEvent1);
    expect(consoleErrorSpy).toHaveBeenCalledTimes(1);

    // Reset mock for second message
    (batchAudioChunks as jest.Mock).mockReturnValueOnce(new ArrayBuffer(2560));

    // Second message should work
    mockWorklet.port.onmessage?.(mockEvent2);
    expect(mockOnMessage).toHaveBeenCalledWith(new ArrayBuffer(2560));

    consoleErrorSpy.mockRestore();
  });
});
