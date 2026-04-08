import { attachBatchedWorkletMessageHandler } from './attachBatchedWorkletMessageHandler';
import { onopenEventHandler } from './onopenEventHandler';

jest.mock('./attachBatchedWorkletMessageHandler');

describe('onopenEventHandler', () => {
  let mockAudioContext: AudioContext;
  let mockWorklet: AudioWorkletNode;
  let mockSocket: WebSocket;
  let floatQueueRef: React.RefObject<Float32Array[]>;
  let queuedSamplesRef: React.RefObject<number>;

  beforeEach(() => {
    jest.clearAllMocks();

    floatQueueRef = { current: [] };
    queuedSamplesRef = { current: 0 };

    mockAudioContext = {
      state: 'running',
    } as unknown as AudioContext;

    mockWorklet = {
      port: {
        postMessage: jest.fn(),
      },
    } as unknown as AudioWorkletNode;

    mockSocket = {
      readyState: WebSocket.OPEN,
      send: jest.fn(),
    } as unknown as WebSocket;
  });

  it('should call attachBatchedWorkletMessageHandler', () => {
    onopenEventHandler({
      audioContext: mockAudioContext,
      floatQueueRef,
      queuedSamplesRef,
      socket: mockSocket,
      worklet: mockWorklet,
    });

    expect(attachBatchedWorkletMessageHandler).toHaveBeenCalled();
  });

  it('should send audio config message to socket', () => {
    onopenEventHandler({
      audioContext: mockAudioContext,
      floatQueueRef,
      queuedSamplesRef,
      socket: mockSocket,
      worklet: mockWorklet,
    });

    expect(mockSocket.send).toHaveBeenCalledWith(expect.any(String));
  });
});
