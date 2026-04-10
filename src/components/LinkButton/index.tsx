import Link from 'next/link';

import { buttonStyles } from '@/styles/shared';

interface LinkButton {
  href: string;
  value: string;
}

const LinkButton = ({ href, value }: LinkButton) => {
  return (
    <Link
      className={buttonStyles}
      href={href}
    >
      {value}
    </Link>
  );
};

export default LinkButton;
