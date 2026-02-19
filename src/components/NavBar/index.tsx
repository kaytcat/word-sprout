'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import styles from './index.module.css';

import classNames from 'classnames';

const NavBar = () => {
  const currentPath = usePathname();

  return (
    <nav className="text-base">
      <Link
        className={classNames(styles.link, {
          [styles.active]: currentPath === '/stories',
        })}
        href="/stories"
      >
        Stories
      </Link>
    </nav>
  );
};

export default NavBar;
