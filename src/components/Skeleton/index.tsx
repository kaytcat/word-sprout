import classNames from 'classnames';
import styles from './index.module.css';


export default function Skeleton() {
  return <div className={classNames('bg-(--bg-darker)', styles.skeleton)} />;
}
