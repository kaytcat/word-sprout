import { useEffect, useRef } from 'react';
import styles from './index.module.css';

interface StoryAnimationProps {
  id: string;
  name: string;
  label: string;
  pauseAt?: number;
  resume?: boolean;
}

const StoryAnimation = ({
  id,
  name,
  label,
  pauseAt,
  resume = false,
}: StoryAnimationProps) => {
  const playerRef = useRef<SvgatorPlayer | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const obj = document.getElementById('catAnimation');

    if (obj instanceof HTMLObjectElement) {
      const onLoad = () => {
        const svgDoc = obj.contentDocument;
        const svg = svgDoc?.querySelector('svg');

        if (!svg?.svgatorPlayer) return;

        svg.svgatorPlayer.ready((player) => {
          playerRef.current = player;
          playerRef.current.seek(0);
          playerRef.current.play();

          if (pauseAt) {
            const checkTime = () => {
              if (player.currentTime >= pauseAt) {
                player.pause();
                cancelAnimationFrame(rafRef.current || 0);
                return;
              }

              rafRef.current = requestAnimationFrame(checkTime);
            };

            rafRef.current = requestAnimationFrame(checkTime);
          }
        });
      };

      obj.addEventListener('load', onLoad);

      return () => obj.removeEventListener('load', onLoad);
    }
  }, [pauseAt]);

  useEffect(() => {
    if (!resume) return;

    playerRef.current?.play();
  }, [resume]);

  return (
    <div className={styles.animationContainer}>
      <object
        id={id}
        type="image/svg+xml"
        data={`/${name}.svg`}
        aria-label={label}
      />
    </div>
  );
};

export default StoryAnimation;
