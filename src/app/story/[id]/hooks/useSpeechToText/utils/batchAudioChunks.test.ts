import { batchAudioChunks } from './batchAudioChunks';

describe('batchAudioChunks', () => {
  const TARGET_SAMPLES = 640;

  let floatQueueRef: React.RefObject<Float32Array[]>;
  let queuedSamplesRef: React.RefObject<number>;

  beforeEach(() => {
    floatQueueRef = { current: [] };
    queuedSamplesRef = { current: 0 };
  });

  it('should accumulate samples without returning buffer when below target', () => {
    const samples = new Float32Array(320); // Half of target
    const event = new MessageEvent('message', {
      data: { samples },
    });

    const result = batchAudioChunks({
      event,
      floatQueueRef,
      queuedSamplesRef,
    });

    expect(result).toBeUndefined();
    expect(floatQueueRef.current).toHaveLength(1);
    expect(queuedSamplesRef.current).toBe(320);
  });

  it('should return buffer when reaching target samples', () => {
    const samples1 = new Float32Array(320);
    const samples2 = new Float32Array(320);

    // Fill with identifiable data
    samples1.fill(1);
    samples2.fill(2);

    const event1 = new MessageEvent('message', {
      data: { samples: samples1 },
    });

    const event2 = new MessageEvent('message', {
      data: { samples: samples2 },
    });

    // First call - accumulate
    const result1 = batchAudioChunks({
      event: event1,
      floatQueueRef,
      queuedSamplesRef,
    });

    expect(result1).toBeUndefined();

    // Second call - should return buffer
    const result2 = batchAudioChunks({
      event: event2,
      floatQueueRef,
      queuedSamplesRef,
    });

    expect(result2).toBeInstanceOf(ArrayBuffer);
    expect(result2?.byteLength).toBe(TARGET_SAMPLES * 4); // 4 bytes per float32
  });

  it('should correctly batch and order samples', () => {
    const samples1 = new Float32Array(320);
    const samples2 = new Float32Array(320);

    samples1.fill(1);
    samples2.fill(2);

    const event1 = new MessageEvent('message', {
      data: { samples: samples1 },
    });

    const event2 = new MessageEvent('message', {
      data: { samples: samples2 },
    });

    batchAudioChunks({
      event: event1,
      floatQueueRef,
      queuedSamplesRef,
    });

    const result = batchAudioChunks({
      event: event2,
      floatQueueRef,
      queuedSamplesRef,
    });

    if (result) {
      const resultArray = new Float32Array(result);
      const firstHalf = resultArray.slice(0, 320);
      const secondHalf = resultArray.slice(320, 640);

      // First half should be 1s, second half should be 2s
      expect(Array.from(firstHalf)).toEqual(Array(320).fill(1));
      expect(Array.from(secondHalf)).toEqual(Array(320).fill(2));
    }
  });

  it('should reset queued samples counter after returning buffer', () => {
    const samples1 = new Float32Array(320);
    const samples2 = new Float32Array(320);

    const event1 = new MessageEvent('message', {
      data: { samples: samples1 },
    });

    const event2 = new MessageEvent('message', {
      data: { samples: samples2 },
    });

    batchAudioChunks({
      event: event1,
      floatQueueRef,
      queuedSamplesRef,
    });

    expect(queuedSamplesRef.current).toBe(320);

    batchAudioChunks({
      event: event2,
      floatQueueRef,
      queuedSamplesRef,
    });

    expect(queuedSamplesRef.current).toBe(0);
  });

  it('should handle multiple batches in sequence', () => {
    const samples = new Float32Array(320);
    samples.fill(0.5);

    let result;
    for (let i = 0; i < 4; i++) {
      const event = new MessageEvent('message', {
        data: { samples: new Float32Array(samples) },
      });

      result = batchAudioChunks({
        event,
        floatQueueRef,
        queuedSamplesRef,
      });

      // Should return on odd iterations (1, 3) when 640 samples accumulated
      if (i % 2 === 0) {
        // Even iterations (0, 2) - accumulating
        expect(result).toBeUndefined();
        expect(queuedSamplesRef.current).toBe(320);
      } else {
        // Odd iterations (1, 3) - should return buffer
        expect(result).toBeInstanceOf(ArrayBuffer);
        expect(queuedSamplesRef.current).toBe(0);
      }
    }
  });

  it('should handle chunks larger than target samples', () => {
    const samples = new Float32Array(960); // 1.5x target
    samples.fill(1);

    const event = new MessageEvent('message', {
      data: { samples },
    });

    const result = batchAudioChunks({
      event,
      floatQueueRef,
      queuedSamplesRef,
    });

    expect(result).toBeInstanceOf(ArrayBuffer);
    expect(queuedSamplesRef.current).toBe(320); // 960 - 640
    expect(floatQueueRef.current.length).toBeGreaterThan(0);
  });

  it('should handle very small chunks', () => {
    const samples = new Float32Array(64);
    samples.fill(1);

    for (let i = 0; i < 10; i++) {
      const event = new MessageEvent('message', {
        data: { samples: new Float32Array(samples) },
      });

      const result = batchAudioChunks({
        event,
        floatQueueRef,
        queuedSamplesRef,
      });

      if (i < 9) {
        expect(result).toBeUndefined();
      } else {
        expect(result).toBeInstanceOf(ArrayBuffer);
      }
    }
  });

  it('should maintain queue state across calls', () => {
    const samples1 = new Float32Array(200);
    const samples2 = new Float32Array(200);
    const samples3 = new Float32Array(240);

    const event1 = new MessageEvent('message', {
      data: { samples: samples1 },
    });
    const event2 = new MessageEvent('message', {
      data: { samples: samples2 },
    });
    const event3 = new MessageEvent('message', {
      data: { samples: samples3 },
    });

    batchAudioChunks({
      event: event1,
      floatQueueRef,
      queuedSamplesRef,
    });
    expect(queuedSamplesRef.current).toBe(200);

    batchAudioChunks({
      event: event2,
      floatQueueRef,
      queuedSamplesRef,
    });
    expect(queuedSamplesRef.current).toBe(400);

    const result = batchAudioChunks({
      event: event3,
      floatQueueRef,
      queuedSamplesRef,
    });

    expect(result).toBeInstanceOf(ArrayBuffer);
    expect(queuedSamplesRef.current).toBe(0);
  });
});
