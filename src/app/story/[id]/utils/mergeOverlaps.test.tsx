import mergeOverlap from './mergeOverlaps';

describe('mergeOverlap', () => {
  it('returns next array when prev is empty', () => {
    const result = mergeOverlap([], ['hello', 'world']);
    expect(result).toEqual(['hello', 'world']);
  });

  it('returns prev array when next is empty', () => {
    const result = mergeOverlap(['hello', 'world'], []);
    expect(result).toEqual(['hello', 'world']);
  });

  it('returns empty array when both are empty', () => {
    const result = mergeOverlap([], []);
    expect(result).toEqual([]);
  });

  it('merges arrays with single word overlap at end/start', () => {
    const result = mergeOverlap(['the', 'dog'], ['dog', 'is', 'big']);
    expect(result).toEqual(['the', 'dog', 'is', 'big']);
  });

  it('merges arrays with multi-word overlap', () => {
    const result = mergeOverlap(
      ['the', 'big', 'dog'],
      ['big', 'dog', 'is', 'fast'],
    );
    expect(result).toEqual(['the', 'big', 'dog', 'is', 'fast']);
  });

  it('merges arrays with full overlap of prev array', () => {
    const result = mergeOverlap(['dog', 'is'], ['dog', 'is', 'big']);
    expect(result).toEqual(['dog', 'is', 'big']);
  });

  it('concatenates arrays with no overlap', () => {
    const result = mergeOverlap(['hello', 'world'], ['foo', 'bar']);
    expect(result).toEqual(['hello', 'world', 'foo', 'bar']);
  });

  it('handles single word arrays with overlap', () => {
    const result = mergeOverlap(['dog'], ['dog']);
    expect(result).toEqual(['dog']);
  });

  it('handles single word arrays without overlap', () => {
    const result = mergeOverlap(['dog'], ['cat']);
    expect(result).toEqual(['dog', 'cat']);
  });

  it('finds longest possible overlap', () => {
    const result = mergeOverlap(
      ['a', 'b', 'c', 'd'],
      ['b', 'c', 'd', 'e', 'f'],
    );
    expect(result).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
  });

  it('prefers longer overlaps over shorter ones', () => {
    const result = mergeOverlap(['is', 'big', 'is'], ['is', 'big', 'dog']);
    // Should find 'is big' overlap, not just 'is'
    expect(result).toEqual(['is', 'big', 'is', 'big', 'dog']);
  });

  it('handles arrays with repeated words', () => {
    const result = mergeOverlap(['the', 'the'], ['the', 'cat']);
    expect(result).toEqual(['the', 'the', 'cat']);
  });

  it('does not mutate original arrays', () => {
    const prev = ['hello', 'world'];
    const next = ['world', 'foo'];
    const prevCopy = [...prev];
    const nextCopy = [...next];

    mergeOverlap(prev, next);

    expect(prev).toEqual(prevCopy);
    expect(next).toEqual(nextCopy);
  });
});
