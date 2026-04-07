import { useEffect } from 'react';

interface UseVisibilityListenerProps {
  onPause: () => Promise<void>;
  onResume: () => Promise<void>;
  isActive: boolean;
}

/**
 * A hook that listens for visibility changes and triggers the appropriate callbacks.
 * @param param0 - The visibility listener parameters.
 */
export const useVisibilityListener = ({
  onPause,
  onResume,
  isActive,
}: UseVisibilityListenerProps) => {
  useEffect(() => {
    console.log('SHOULD CHECK VISIBILITY', isActive);
    if (!isActive) return;

    const handlePause = async () => {
      await onPause();
    };

    // Only resume if the tab is actually visible
    const handleResume = async () => {
      if (!document.hidden) await onResume();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) handlePause();
      else handleResume(); // tab became visible again
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handlePause);
    window.addEventListener('focus', handleResume);
    window.addEventListener('pagehide', handlePause);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handlePause);
      window.removeEventListener('focus', handleResume);
      window.removeEventListener('pagehide', handlePause);
      handlePause();
    };
  }, [onPause, onResume, isActive]);
};
