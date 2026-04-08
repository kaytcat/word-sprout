import { screen, render, waitFor, act } from '@testing-library/react';

import { useMicrophoneVisualizer } from '../../hooks/useMicrophoneVisualizer';
import { useWavePhase } from '../../hooks/useWavePhase';
import BarVisualization from './index';

jest.mock('../../hooks/useMicrophoneVisualizer', () => ({
  useMicrophoneVisualizer: jest.fn(),
}));
jest.mock('../../hooks/useWavePhase', () => ({
  useWavePhase: jest.fn(),
}));

describe('BarVisualization', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the correct number of bars', async () => {
    render(<BarVisualization isListening={true} analyser={null} bars={2} />);

    const bars = screen.getAllByTestId(/wave-bar-/);
    expect(bars).toHaveLength(2);
  });

  it('renders bars with correct max heights based on loudness level', async () => {
    (useMicrophoneVisualizer as jest.Mock).mockReturnValue(90);
    (useWavePhase as jest.Mock).mockReturnValue(1);

    render(<BarVisualization isListening={true} analyser={null} bars={1} />);

    const bars = screen.getAllByTestId(/wave-bar-/);
    expect(bars).toHaveLength(1);

    await waitFor(() => {
      expect(bars[0]).toHaveStyle({ height: '40px' });
    });
  });

  it('renders bars with correct min heights based on loudness level', async () => {
    (useMicrophoneVisualizer as jest.Mock).mockReturnValue(0);
    (useWavePhase as jest.Mock).mockReturnValue(1);

    render(<BarVisualization isListening={true} analyser={null} bars={1} />);

    const bars = screen.getAllByTestId(/wave-bar-/);
    expect(bars).toHaveLength(1);

    await waitFor(() => {
      expect(bars[0]).toHaveStyle({ height: '5px' });
      expect(bars[0]).toHaveClass('quiet');
    });
  });

  it('renders min height when not listening', async () => {
    (useMicrophoneVisualizer as jest.Mock).mockReturnValue(0);
    (useWavePhase as jest.Mock).mockReturnValue(1);

    render(<BarVisualization isListening={false} analyser={null} bars={1} />);

    const bars = screen.getAllByTestId(/wave-bar-/);
    expect(bars).toHaveLength(1);

    await waitFor(() => {
      expect(bars[0]).toHaveStyle({ height: '5px' });
      expect(bars[0]).toHaveClass('quiet');
    });
  });
});
