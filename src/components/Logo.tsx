'use client';

import AnimationSvg from '@/components/AnimationSvg';
import useSvgatorAnimation from '@/app/hooks/useSvgatorAnimation';
import Link from 'next/link';

const Logo = () => {
  const id = 'word-sprout-logo';

  useSvgatorAnimation({
    id,
    animateOn: 'hover',
    onClick: '/',
  });

  return (
    <Link
      href="/"
      className="focus-visible:outline-2 focus-visible:var(--color-primary) cursor-pointer"
    >
      <div className="flex align-middle items-center cursor-pointer">
        <AnimationSvg
          id={id}
          name="logo"
          styles={{ width: 40, height: 40 }}
          label="Word Sprout Logo"
        />
        <h1 className="pl-2 text-2xl font-black focus:outline-2">
          Word Sprout
        </h1>
      </div>
    </Link>
  );
};

export default Logo;
