import { useMicrophoneVisualizer } from '../../hooks/useMicrophoneVisualizer';
import { useWavePhase } from '../../hooks/useWavePhase';

import { Bar } from './Bar';

type Props = {
  isListening: boolean;
  analyser: AnalyserNode | null;
  bars?: number;
};

export function BarVisualization({ isListening, analyser, bars = 24 }: Props) {
  const level = useMicrophoneVisualizer(analyser);
  const phase = useWavePhase({ isListening, level });

  return (
    <>
      <div
        data-testid="wave-bar"
        className="px-10 relative flex items-end justify-center h-10 gap-1.5"
        aria-hidden="true"
      >
        {Array.from({ length: bars }).map((_, i) => (
          <Bar
            key={i}
            index={i}
            totalBars={bars}
            level={level}
            phase={phase}
            isListening={isListening}
          />
        ))}
      </div>
    </>
  );
}

export default BarVisualization;
