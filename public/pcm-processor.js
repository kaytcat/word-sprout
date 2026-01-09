/**
 * Audio Worklet Processor for PCM audio data
 * In order for real-time audio processing to work, we need to convert audio data into PCM format.
 */
class PCMProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;

    // Float32 PCM
    const samples = input[0];

    // Copy buffer (required!)
    this.port.postMessage(samples.slice(0));

    return true;
  }
}

registerProcessor('pcm-processor', PCMProcessor);
