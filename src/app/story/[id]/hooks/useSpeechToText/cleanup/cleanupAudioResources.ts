export const cleanupAudioResources = async (
  audioContextRef: React.RefObject<AudioContext | null>,
  sourceRef: React.RefObject<MediaStreamAudioSourceNode | null>,
  workletRef: React.RefObject<AudioWorkletNode | null>,
  streamRef: React.RefObject<MediaStream | null>,
) => {
  // Stop audio
  if (streamRef.current) {
    streamRef.current.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  // Clean up AudioWorklet
  sourceRef.current?.disconnect();
  workletRef.current?.port.postMessage({ type: 'stop' });
  workletRef.current?.disconnect();

  // Suspend audio context
  if (audioContextRef.current?.state === 'running') {
    await audioContextRef.current.close();
    audioContextRef.current = null;
  }
};
