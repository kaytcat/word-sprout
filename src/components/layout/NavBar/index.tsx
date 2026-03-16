'use client';

import classNames from 'classnames';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './index.module.css';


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
