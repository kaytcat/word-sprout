function mergeOverlap(prev: string[], next: string[]): string[] {
  if (!prev.length) return next;
  if (!next.length) return prev;

  const prevWords = prev;
  const nextWords = next;

  const maxOverlap = Math.min(prevWords.length, nextWords.length);

  for (let overlap = maxOverlap; overlap > 0; overlap--) {
    const prevSlice = prevWords.slice(-overlap).join(' ');
    const nextSlice = nextWords.slice(0, overlap).join(' ');

    if (prevSlice === nextSlice) {
      return prevWords.slice(0, prevWords.length - overlap).concat(nextWords);
    }
  }

  return [...prev, ...next];
}

export default mergeOverlap;
