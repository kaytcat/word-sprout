import useSvgatorAnimation from '@/app/hooks/useSvgatorAnimation';
import AnimationSvg from '@/components/AnimationSvg';

import styles from './index.module.css';

const Success = ({
  id,
  startAnimation,
}: {
  id: string;
  startAnimation: boolean;
}) => {
  const { animate: animateSuccess } = useSvgatorAnimation({
    id,
  });

  if (startAnimation) {
    animateSuccess();
  }

  return (
    <div className={styles.success}>
      <AnimationSvg
        id={id}
        name="success"
        label="success"
        styles={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};

export default Success;
