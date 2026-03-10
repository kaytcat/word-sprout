'use client';

import Link from 'next/link';
import useSvgatorAnimation from '@/app/hooks/useSvgatorAnimation';
import AnimationSvg from '@/components/AnimationSvg';

const Logo = () => {
  const id = 'word-sprout-logo';

  useSvgatorAnimation({
    animateOn: 'hover',
    id,
    onClick: '/',
  });

  return (
    <Link href="/" className="focus-visible:outline-2 cursor-pointer">
      <div className="flex align-middle items-center cursor-pointer">
        <AnimationSvg
          id={id}
          name="logo"
          styles={{ height: 40, width: 40 }}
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
