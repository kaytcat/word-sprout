const VOICE_THRESHOLD = 0.01; // RMS
const SMOOTHING = 0.8; // Smooth/debounce

function getRMS(samples) {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] * samples[i];
  }
  return Math.sqrt(sum / samples.length);
}

/**
 * Audio Worklet Processor for PCM audio data
 * In order for real-time audio processing to work, we need to convert audio data into PCM format.
 */
class PCMProcessor extends AudioWorkletProcessor {
  avgRMS = 0;

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;

    // Float32 PCM
    const samples = input[0];
    const rms = getRMS(samples);

    this.avgRMS = SMOOTHING * this.avgRMS + (1 - SMOOTHING) * rms;
    const isSpeaking = this.avgRMS > VOICE_THRESHOLD;

    // Copy buffer (required!)
    this.port.postMessage({ samples: samples.slice(0), speaking: true });

    return true;
  }
}

registerProcessor('pcm-processor', PCMProcessor);
