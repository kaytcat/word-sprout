'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface UseSvgatorAnimationProps {
  id: string;
  pauseAt?: number;
  reset?: boolean;
  animateOn?: 'hover' | 'click' | 'load';
  onClick?: string;
  resume?: boolean;
}

const useSvgatorAnimation = ({
  id,
  animateOn,
  pauseAt,
  // Passses a route to be used
  onClick,
  resume,
}: UseSvgatorAnimationProps) => {
  const router = useRouter();
  const playerRef = useRef<SvgatorPlayer | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const obj = document.getElementById(id);

    if (!(obj instanceof HTMLObjectElement)) return;

    const onLoad = () => {
      const svgDoc = obj.contentDocument;
      const svg = svgDoc?.querySelector('svg');

      if (!svg?.svgatorPlayer) return;

      svg.svgatorPlayer.ready((player) => {
        playerRef.current = player;

        // Click handler
        if (onClick) {
          svg.addEventListener('click', handleOnClick);
          // Make sure if it's clickable that we change the cursor on the svg
          svg.style.cursor = 'pointer';
        }

        if (animateOn === 'load') {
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
        }
      });
    };

    const onMouseEnter = () => {
      playerRef.current?.play();
    };

    const onMouseLeave = () => {
      playerRef.current?.stop();
    };

    const handleOnClick = () => {
      if (onClick) {
        router.push(onClick);
      }
    };

    if (animateOn === 'hover') {
      obj.addEventListener('mouseenter', onMouseEnter);
      obj.addEventListener('mouseleave', onMouseLeave);
    }

    obj.addEventListener('load', onLoad);

    // Check if already loaded (cached)
    if (obj.contentDocument?.querySelector('svg')?.svgatorPlayer) {
      onLoad();
    }

    return () => {
      if (animateOn === 'hover') {
        obj.removeEventListener('mouseenter', onMouseEnter);
        obj.removeEventListener('mouseleave', onMouseLeave);
      }

      if (onClick) {
        obj.removeEventListener('click', handleOnClick);
      }

      obj.removeEventListener('load', onLoad);

      playerRef.current?.stop();

      const svgDoc = obj.contentDocument;
      const svg = svgDoc?.querySelector('svg');

      if (!svg) return;

      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }

      if (onClick) {
        svg.removeEventListener('click', handleOnClick);
      }
    };
  }, [pauseAt, animateOn, id, onClick, router]);

  useEffect(() => {
    if (resume) playerRef.current?.play();
  }, [resume]);

  const animate = () => {
    if (playerRef.current?.hasEnded) {
      playerRef.current?.restart();
    } else {
      playerRef.current?.restart();
    }
  };

  return { animate };
};

export default useSvgatorAnimation;
