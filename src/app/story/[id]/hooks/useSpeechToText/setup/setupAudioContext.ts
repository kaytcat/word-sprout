interface SetupAudioContextParams {
  stream: MediaStream;
}

interface SetupAudioContextReturn {
  audioContext: AudioContext;
  source: MediaStreamAudioSourceNode;
  analyser: AnalyserNode;
}

/**
 * Sets up the audio context for processing speech.
 * @param param0 - The media stream from the user's microphone.
 * @returns An object containing the audio context, source node, and analyser node.
 */
export const setupAudioContext = ({
  stream,
}: SetupAudioContextParams): SetupAudioContextReturn => {
  const audioContext = new AudioContext({
    sampleRate: 16000,
  });

  // Creates a new audio source node object which can be used by the AudioWorklets to process to PCM format
  const source = audioContext.createMediaStreamSource(stream);

  // Setup analyser node
  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.8;
  source.connect(analyser);

  return {
    analyser,
    audioContext,
    source,
  };
};
