import Image from 'next/image';

export default function Home() {
  return (
    <>
      <section className="grid grid-cols-2 gap-4 content-center justify-center min-h-screen bg-color-cream font-sans dark:bg-black text-center px-4">
        <div>
          <h1 className="text-4xl font-extrabold font-nunito">
            Helping your child read, word for word
          </h1>
          <p className="mt-4 text-lg font-lexend">
            Interactive stories designed to help your child grow into a
            confident reader.
          </p>
        </div>
      </section>
      <section></section>
    </>
  );
}
