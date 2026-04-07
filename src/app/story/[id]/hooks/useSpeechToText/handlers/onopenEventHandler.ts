import { attachBatchedWorkletMessageHandler } from './attachBatchedWorkletMessageHandler';

interface OnOpenEventHandlerParams {
  audioContext: AudioContext;
  floatQueueRef: React.RefObject<Float32Array[]>;
  queuedSamplesRef: React.RefObject<number>;
  socket: WebSocket;
  worklet: AudioWorkletNode;
}

export const onopenEventHandler = ({
  audioContext,
  floatQueueRef,
  queuedSamplesRef,
  socket,
  worklet,
}: OnOpenEventHandlerParams) => {
  console.log('WebSocket connected');

  // clear batching buffers when (re)connecting
  floatQueueRef.current = [];
  queuedSamplesRef.current = 0;

  socket.send(
    JSON.stringify({
      sampleRate: audioContext.sampleRate,
      type: 'config',
    }),
  );

  console.log('Config sent starting audio stream.');

  attachBatchedWorkletMessageHandler({
    floatQueueRef,
    onMessage: (message) => {
      if (socket.readyState === WebSocket.OPEN && message !== undefined) {
        socket.send(message);
      }
    },
    queuedSamplesRef,
    worklet,
  });
};
