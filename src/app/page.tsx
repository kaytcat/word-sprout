'use client';


import AnimationSvg from '@/components/AnimationSvg';
import LinkButton from '@/components/LinkButton';
import useSvgatorAnimation from './hooks/useSvgatorAnimation';

export default function Home() {
  const id = 'word-sprout-hero';

  useSvgatorAnimation({
    animateOn: 'load',
    id,
  });

  return (
    <>
      <section className="h-[calc(100vh-56px)] gap-2 sm:gap-5 flex flex-col items-center pt-5 px-3 sm:px-0 m-auto sm:pt-0 justify-self-start sm:justify-center">
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-center font-nunito -mb-10 sm:mb-0">
          Helping your child read, <br />
          word for word
        </h1>
        <div className="sm:px-5">
          <AnimationSvg
            id={id}
            label="Word sprout hero"
            name="hero"
            styles={{ height: '45vh', width: '100%' }}
          />
        </div>

        <p className="-mt-10 sm:mt-0 text-md sm:text-lg font-lexend text-center">
          Interactive stories designed to help children <br />
          grow into confident readers.
        </p>
        <LinkButton href="/stories" value="Browse Stories" />
      </section>
    </>
  );
}
