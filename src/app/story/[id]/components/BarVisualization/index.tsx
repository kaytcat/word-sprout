import classNames from 'classnames';
import { useEffect, useRef, useState } from 'react';
import { useMicrophoneVisualizer } from '../../hooks/useMicrophoneVisualizer';
import styles from './index.module.css';

type Props = {
  isListening: boolean;
  analyser: AnalyserNode | null;
  bars?: number;
};

export function BarVisualization({ isListening, analyser, bars = 24 }: Props) {
  const level = useMicrophoneVisualizer(analyser);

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

  const QUIET = 0.4; // tune this (0.02–0.06)
  const isQuiet = level < QUIET;

  const minH = 5; // px
  const maxH = 40; // px

  // Boost low speech a bit (optional)
  const loudness = Math.pow(level, 0.9);
  const amp = (maxH - minH) * loudness;

  return (
    <>
      <div
        data-testid="wave-bar"
        className="px-10 relative flex items-end justify-center h-10 gap-1.5"
        aria-hidden="true"
      >
        {Array.from({ length: bars }).map((_, i) => {
          const t = i / (bars - 1); // 0..1, 0 being left side 1 being right
          const center = 1 - Math.abs(t - 0.5) * 3; // Highest peak in the middle

          // Prevents edges from going completely flat
          const envelope = 0.4 + 0.6 * Math.pow(center, 2);

          // Multi-peak wave across the bars
          const cycles = 2.5;
          const wave = (Math.sin(t * Math.PI * 2 * cycles + phase) + 1) / 2; // 0..1

          // Combine
          //   const height = minH + amp * envelope * (0.35 + 0.65 * wave);
          const base = minH + amp * 0.28; // baseline “hill body”
          const motion = amp * 0.72 * envelope * wave; // movement portion

          const height = !isListening ? minH : base + motion;
          //   const height = minH + amp * envelope * (0.35 + 0.65 * wave);

          // Gradient slice amount
          const percent = (i / (bars - 1)) * 100;

          return (
            <div
              key={i}
              className={classNames(styles.waveBar, {
                [styles.quiet]: isQuiet || !isListening,
              })}
              style={{
                backgroundPosition: `${percent}% 0`,
                height: `${height}px`,
              }}
            />
          );
        })}
      </div>
    </>
  );
}

export default BarVisualization;
