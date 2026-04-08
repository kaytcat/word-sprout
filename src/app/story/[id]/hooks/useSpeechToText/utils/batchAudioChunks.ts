interface BatchAudioChunksParams {
  event: MessageEvent;
  floatQueueRef: React.RefObject<Float32Array[]>;
  queuedSamplesRef: React.RefObject<number>;
}

/**
 * Batches audio chunks from the event into the float queue.
 * @param param0 - The parameters for batching audio chunks.
 * @returns The batched audio chunks as an ArrayBuffer or undefined.
 */
export const batchAudioChunks = ({
  event,
  floatQueueRef,
  queuedSamplesRef,
}: BatchAudioChunksParams): ArrayBuffer | undefined => {
  const TARGET_SAMPLES = 640; // 40ms @ 16kHz
  const { samples } = event.data as {
    samples: Float32Array;
  };

  // batch 8ms chunks into ~40ms chunks before sending
  floatQueueRef.current.push(samples);
  queuedSamplesRef.current += samples.length;

  while (queuedSamplesRef.current >= TARGET_SAMPLES) {
    const out = new Float32Array(TARGET_SAMPLES);
    let offset = 0;

    while (offset < TARGET_SAMPLES) {
      const head = floatQueueRef.current[0];
      const need = TARGET_SAMPLES - offset;

      if (head.length <= need) {
        out.set(head, offset);
        offset += head.length;
        floatQueueRef.current.shift();
      } else {
        out.set(head.subarray(0, need), offset);
        floatQueueRef.current[0] = head.subarray(need);
        offset += need;
      }
    }

    // Reset the queued samples counter
    queuedSamplesRef.current -= TARGET_SAMPLES;
    return out.buffer;
  }
};
