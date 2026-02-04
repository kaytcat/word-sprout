'use client';

import Link from 'next/link';

import AnimationSvg from '@/components/AnimationSvg';
import useSvgatorAnimation from '@/app/hooks/useSvgatorAnimation';

export default function Stories() {
  const id = 'surprise-hat-cover';

  useSvgatorAnimation({
    id,
    animateOn: 'hover',
    onClick: '/story',
  });
  return (
    <div className="relative">
      <section className="p-6 text-center flex w-full items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold font-display">Stories</h1>
          <p className="mt-4 text-lg">Explore our collection of stories.</p>
        </div>
      </section>
      <section className="px-8 py-16">
        <div className="grid grid-cols-3 gap-4 content-center justify-center">
          <div className="bg-white shadow-md rounded-xl  flex flex-col items-center hover:shadow-lg duration-300 transition-shadow">
            <div className="w-full">
              <AnimationSvg
                id={id}
                name="surprise-hat-cover"
                label="Surprise hat story cover"
                styles={{ width: '100%', height: '100%' }}
              />
            </div>
            <Link href="/story" className="p-6 w-full bg-(--color-primary)">
              <h2 className="text-2xl font-nunito font-bold">Surprise Hat</h2>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
