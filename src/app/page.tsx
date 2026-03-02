'use client';

import useSvgatorAnimation from './hooks/useSvgatorAnimation';

import AnimationSvg from '@/components/AnimationSvg';
import LinkButton from '@/components/LinkButton';

export default function Home() {
  const id = 'word-sprout-hero';

  useSvgatorAnimation({
    id,
    animateOn: 'load',
  });

  return (
    <>
      <section className="h-[calc(100vh-56px)] gap-5 flex flex-col items-center justify-center">
        <h1 className="text-5xl font-extrabold text-center font-nunito">
          Helping your child read, <br />
          word for word
        </h1>
        <div className="rounded-[5rem] px-5">
          <AnimationSvg
            id={id}
            label="Word sprout hero"
            name="hero"
            styles={{ width: '100%', height: '45vh' }}
          />
        </div>

        <p className="text-lg font-lexend text-center">
          Interactive stories designed to help children <br />
          grow into confident readers.
        </p>
        <LinkButton href="/stories" value="Browse Stories" />
      </section>
    </>
  );
}
