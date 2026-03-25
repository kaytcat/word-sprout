import { useRef, useState, useEffect } from 'react';

type UseWavePhaseProps = {
  isListening: boolean;
  level: number;
};

//** Custom hook to manage wave phase for audio visualization */
export function useWavePhase({ isListening, level }: UseWavePhaseProps) {
  const [phase, setPhase] = useState(0);
  const levelRef = useRef(level);
  const rafRef = useRef<number | null>(null);
  const lastPhaseUpdateRef = useRef(0);
  const phaseRef = useRef(0);

  // Stores latest mic level without causing rerender
  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  useEffect(() => {
    const tick = (time: number) => {
      rafRef.current = requestAnimationFrame(tick);

      // Throttle phase to 33fps updates to prevent setting state 60fps
      // 33ms = 30fps
      if (time - lastPhaseUpdateRef.current < 33) return;
      lastPhaseUpdateRef.current = time;

      if (!isListening) return;

      const lvl = levelRef.current;

      // Only advance wave when there's meaningful audio. 0 being silent and 1 being loud.
      if (lvl > 0.02) {
        phaseRef.current = (phaseRef.current + 0.12) % (Math.PI * 2);
      } else {
        // Else drift slowly to a resting state
        phaseRef.current = (phaseRef.current + 0.01) % (Math.PI * 2);
      }

      // Rerender
      setPhase(phaseRef.current);
    };

    // Begin loop
    if (isListening) {
      rafRef.current = requestAnimationFrame(tick);
    }

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [level, isListening]);

  return phase;
}
