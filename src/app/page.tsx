'use client';
import Link from 'next/link';
import AnimationSvg from '@/components/AnimationSvg';
import useSvgatorAnimation from './hooks/useSvgatorAnimation';
import SectionDivider from '@/components/layout/SectionDivider';

export default function Home() {
  const id = 'word-sprout-hero';

  useSvgatorAnimation({
    id,
    animateOn: 'load',
  });

  return (
    <>
      <section className="flex flex-col items-center justify-center gap-5 mx-auto max-w-9/12 min-h-[90vh]">
        <h1 className="text-5xl font-extrabold text-center font-nunito">
          Helping your child read, <br />
          word for word
        </h1>
        <div className="bg-(--bg-warm) rounded-[5rem] px-5">
          <AnimationSvg
            id={id}
            label="Word sprout hero"
            name="hero"
            styles={{ width: '100%', height: '45vh' }}
          />
        </div>

        <p className="text-lg font-lexend">
          Interactive stories designed to help your <br />
          child grow into a confident reader.
        </p>
        <Link
          className="bg-(--btn-secondary-bg) duration-200 transition-colors px-6 py-2 text-size rounded-3xl font-semibold hover:bg-(--btn-secondary-bg-hover)"
          href="/stories"
        >
          Browse Stories
        </Link>
      </section>

      <SectionDivider type="dark" />
      <section className="bg-(--bg-warm) px-8 pb-16"></section>
    </>
  );
}
