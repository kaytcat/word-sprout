import { memo, useEffect } from 'react';
import classNames from 'classnames';

import { usePageStore } from '@/app/providers/pages-store-provider';
import useSvgatorAnimation from '@/app/hooks/useSvgatorAnimation';
import AnimationSvg from '@/components/AnimationSvg';

import styles from './index.module.css';

const Success = () => {
  const id = 'success';
  const { isLastPage, incrementPage } = usePageStore((state) => state);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      incrementPage();
    }, 1500);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [incrementPage]);

  useSvgatorAnimation({
    id,
    animateOn: 'load',
  });

  return (
    <div
      className={classNames('flex flex-col p-5', styles.success, {
        [styles.final]: isLastPage,
      })}
    >
      {isLastPage && (
        <p className="text-4xl pt-5 font-bold text-center font-display shrink-0">
          Great job!
        </p>
      )}
      <div className="min-h-0">
        <AnimationSvg
          id={id}
          name={isLastPage ? 'final-success' : 'success'}
          label="success"
          styles={{ width: '100%', height: '100%' }}
        />
      </div>
    </div>
  );
};

export default memo(Success);
