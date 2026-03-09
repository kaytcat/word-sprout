import ControlButton from '@/components/ControlButton/ControlButton';
import classNames from 'classnames';

import styles from '../index.module.css';

const FullControls = ({
  onPrevPage,
  onNextPage,
  onPauseMic,
  isListening,
}: {
  onPrevPage: () => void;
  onNextPage: () => void;
  onPauseMic: () => void;
  isListening: boolean;
}) => {
  return (
    <>
      <ControlButton onClick={onPrevPage} value="◀ Back" />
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
      <ControlButton onClick={() => onNextPage()} value="Next ▶" />
    </>
  );
};

export default FullControls;
