interface SetupWorkletParams {
  audioContext: AudioContext;
}

interface SetupWorkletReturn {
  worklet: AudioWorkletNode;
}

export const setupWorklet = async ({
  audioContext,
}: SetupWorkletParams): Promise<SetupWorkletReturn> => {
  // Add the worklet module first
  await audioContext.audioWorklet.addModule('/pcm-processor.js');

  // Create the worklet node
  const worklet = new AudioWorkletNode(audioContext, 'pcm-processor');

  return { worklet };
};
