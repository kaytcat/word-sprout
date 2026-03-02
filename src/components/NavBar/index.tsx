'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import styles from './index.module.css';

import classNames from 'classnames';

const NavBar = () => {
  const currentPath = usePathname();

  return (
    <nav className="text-base" aria-label="Primary site navigation">
      <ul>
        <li>
          <Link
            aria-current={currentPath === '/stories' ? 'page' : undefined}
            className={classNames(styles.link, {
              [styles.active]: currentPath === '/stories',
            })}
            href="/stories"
          >
            Stories
          </Link>
        </li>
      </ul>
    </nav>
  );
};

export default NavBar;
