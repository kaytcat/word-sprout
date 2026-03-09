import styles from './index.module.css';

import classNames from 'classnames';

export default function Skeleton() {
  return <div className={classNames('bg-(--bg-darker)', styles.skeleton)} />;
}
