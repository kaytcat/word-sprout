'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="p-8 text-center">
      <h2>Something went wrong loading stories.</h2>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
