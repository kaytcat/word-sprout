import classNames from 'classnames';
import Link from 'next/link';
import styles from './index.module.css';

interface ControlButtonProps {
  ariaLabel?: string;
  onClick?: () => void;
  value: string | React.ReactNode;
  href?: string;
}

const ControlButton = ({
  ariaLabel,
  onClick = () => {},
  value,
  href,
}: ControlButtonProps) => {
  if (href) {
    return (
      <Link
        aria-label={ariaLabel}
        className={classNames(styles.button, 'px-4 sm:px-6 py-2 text-lg')}
        href={href}
        onClick={onClick}
      >
        {value}
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      className={classNames(styles.button, 'px-4 sm:px-6 py-2 text-lg')}
      onClick={onClick}
    >
      {value}
    </button>
  );
};

export default ControlButton;
