import Link from 'next/link';

import SectionDivider from '@/components/layout/SectionDivider';

export default function Stories() {
  return (
    <div className="relative">
      <section className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56">
        <div className="text-center">
          <h1 className="text-4xl font-bold font-display">Stories</h1>
          <p className="mt-4 text-lg">Explore our collection of stories.</p>
        </div>
      </section>
      <SectionDivider type="dark" />
      <section className="bg-(--bg-secondary) px-8 pb-16">
        <div className="grid grid-cols-2 gap-4 content-center justify-center">
          <div className="shadow-md bg-(--bg-default) rounded-xl p-4 flex flex-col items-center hover:shadow-lg duration-300 transition-shadow">
            <Link href="/story">
              <object
                type="image/svg+xml"
                data="/Cat_and_boy_cover.svg"
                aria-label="Word Sprout logo"
                style={{ width: '100%', height: '100%' }}
              />
              <h2>The cat and the boy</h2>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
