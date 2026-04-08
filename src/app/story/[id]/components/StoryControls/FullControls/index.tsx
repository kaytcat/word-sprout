import classNames from 'classnames';

import { usePageStore } from '@/app/providers/pages-store-provider';
import ControlButton from '@/components/ControlButton';

import styles from './index.module.css';

const FullControls = ({
  onPauseMic,
  isListening,
}: {
  onPauseMic: () => void;
  isListening: boolean;
}) => {
  const { incrementPage, decrementPage } = usePageStore((state) => state);
  return (
    <>
      <ControlButton onClick={decrementPage} value="◀ Back" />
      <div className="flex gap-2 justify-center w-full">
        <ControlButton href="/stories" ariaLabel="Back to stories" value="◼" />

        <ControlButton
          onClick={onPauseMic}
          ariaLabel={isListening ? 'Pause microphone' : 'Resume microphone'}
          value={
            <span className="relative">
              <span
                className={classNames(styles.slash, {
                  hidden: isListening,
                })}
              >
                │
              </span>
              🎤︎︎
            </span>
          }
        />
      </div>
      <ControlButton
        ariaLabel="Next page"
        onClick={incrementPage}
        value="Next ▶"
      />
    </>
  );
};

export default FullControls;
