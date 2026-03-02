import styles from './index.module.css';

import classNames from 'classnames';

type SkeletonProps = {
  width?: string;
  height?: string;
  borderRadius?: string;
};

export default function Skeleton() {
  return <div className={classNames('bg-(--bg-darker)', styles.skeleton)} />;
}
