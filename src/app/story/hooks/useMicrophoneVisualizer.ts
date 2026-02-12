import { useEffect, useRef, useState } from 'react';

export function useMicrophoneVisualizer(analyser: AnalyserNode | null) {
  const [level, setLevel] = useState(0);

  const animationRef = useRef<number | null>(null);
  const lastUpdateRef = useRef(0);
  const UPDATE_INTERVAL = 33; // ms → 20fps

  useEffect(() => {
    if (!analyser) return;

    const bufferLength = analyser.fftSize;
    const dataArray = new Uint8Array(bufferLength);

    const tick = (time: number) => {
      animationRef.current = requestAnimationFrame(tick);

      if (time - lastUpdateRef.current < UPDATE_INTERVAL) return;
      lastUpdateRef.current = time;

      analyser.getByteTimeDomainData(dataArray);

      // ---- Calculate RMS (real volume) ----
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        const normalized = (dataArray[i] - 128) / 128;
        sum += normalized * normalized;
      }

      const rms = Math.sqrt(sum / bufferLength);
      // Clamp and slightly boost for kids voices
      const normalizedVolume = Math.min(rms * 2.5, 1);
      // Apply a slight boost to the volume - * 4 is the gain
      const boosted = Math.min(1, Math.pow(normalizedVolume * 5, 0.7));
      setLevel(boosted);
      // setLevel(normalizedVolume);
    };

    animationRef.current = requestAnimationFrame(tick);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [analyser]);

  return level;
}
