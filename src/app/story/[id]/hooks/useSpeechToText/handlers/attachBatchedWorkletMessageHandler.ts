import { batchAudioChunks } from '../utils/batchAudioChunks';

interface AttachBatchedWorkletMessageHandlerParams {
  worklet: AudioWorkletNode;
  floatQueueRef: React.RefObject<Float32Array[]>;
  queuedSamplesRef: React.RefObject<number>;
  onMessage: (message: ArrayBuffer | undefined) => void;
}

/**
 * Listen for messages from the worklet (PCM float32 chunks), batch them and then call onmessage
 */
export const attachBatchedWorkletMessageHandler = ({
  worklet,
  floatQueueRef,
  queuedSamplesRef,
  onMessage,
}: AttachBatchedWorkletMessageHandlerParams): void => {
  worklet.port.onmessage = (event) => {
    try {
      const audioMessage = batchAudioChunks({
        event,
        floatQueueRef,
        queuedSamplesRef,
      });

      onMessage(audioMessage);
    } catch (err) {
      console.error('Error batching audio chunks:', err);
    }
  };
};
