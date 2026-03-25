import classNames from 'classnames';

import styles from './index.module.css';

export function Bar({
  index,
  totalBars,
  level,
  phase,
  isListening,
}: {
  index: number;
  totalBars: number;
  level: number;
  phase: number;
  isListening: boolean;
}) {
  const minH = 5; // px
  const maxH = 40; // px

  const QUIET = 0.4; // TODO: Test diff values (0.02–0.06)
  const isQuiet = level < QUIET;
  // Boost low speech a bit
  const loudness = Math.pow(level, 0.9);
  const amp = (maxH - minH) * loudness;
  const t = totalBars === 1 ? 0 : index / (totalBars - 1); // 0..1, 0 being left side 1 being right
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

  const height = !isListening ? minH : Math.min(base + motion, maxH);
  //   const height = minH + amp * envelope * (0.35 + 0.65 * wave);

  // Gradient slice amount
  const percent = (index / (totalBars - 1)) * 100;

  return (
    <div
      data-testid={`wave-bar-${index}`}
      className={classNames(styles.waveBar, {
        [styles.quiet]: isQuiet || !isListening,
      })}
      style={{
        backgroundPosition: `${percent}% 0`,
        height: `${height}px`,
      }}
    />
  );
}
