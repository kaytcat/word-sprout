import Image from 'next/image';

import Link from 'next/link';

export default function Home() {
  return (
    <>
      <section className="flex w-full flex-col items-center justify-center gap-5 py-[20vh] relative mb-8 min-h-[90vh] overflow-hidden px-6 pb-[24vh] md:mb-8 2xl:py-48 2xl:pb-52">
        <h1 className="text-4xl font-extrabold font-nunito">
          Helping your child read, word for word
        </h1>
        <p className="text-lg font-lexend">
          Interactive stories designed to help your child grow into a confident
          reader.
        </p>
        <Link
          className="bg-(--color-secondary) duration-300 transition-colors px-6 py-4 text-size rounded-3xl font-semibold hover:bg-(--accent-secondary-hover)"
          href="/stories"
        >
          Browse Stories
        </Link>
      </section>
      <section></section>
    </>
  );
}
