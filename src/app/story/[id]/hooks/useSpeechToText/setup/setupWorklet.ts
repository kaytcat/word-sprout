interface SetupWorkletParams {
  audioContext: AudioContext;
  source: MediaStreamAudioSourceNode;
}

interface SetupWorkletReturn {
  worklet: AudioWorkletNode;
}

export const setupWorklet = async ({
  audioContext,
  source,
}: SetupWorkletParams): Promise<SetupWorkletReturn> => {
  // Add the worklet module first
  await audioContext.audioWorklet.addModule('/pcm-processor.js');

  // Create the worklet node
  const worklet = new AudioWorkletNode(audioContext, 'pcm-processor');

  // Connect the audio source to the worklet
  source.connect(worklet);

  return { worklet };
};
