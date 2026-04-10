'use client';
import { buttonStyles } from '@/styles/shared';

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <section className="h-[calc(100vh-56px)] gap-2 sm:gap-5 flex flex-col items-center pt-5 px-3 sm:px-0 m-auto sm:pt-0 justify-self-start sm:justify-center">

      <div className="p-8 text-center">
        <p className="py-3">Oops.. Something went wrong.</p>
        <button type="button" className={buttonStyles} onClick={() => window.location.reload()}>Try again</button>
      </div>
    </section>
  );
}
