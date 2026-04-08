import { MatchedWordsProps } from '@/lib/story/types';
import { createWordsList, updateMatchedWords } from './helpers';

describe('Page Helpers', () => {
  describe('createWordsList', () => {
    it('creates a list of words from plain text', () => {
      const result = createWordsList('the dog is big');
      expect(result).toEqual([
        { status: 'unmatched', word: 'the' },
        { status: 'unmatched', word: 'dog' },
        { status: 'unmatched', word: 'is' },
        { status: 'unmatched', word: 'big' },
      ]);
    });

    it('removes periods from text', () => {
      const result = createWordsList('the dog is big.');
      expect(result).toEqual([
        { status: 'unmatched', word: 'the' },
        { status: 'unmatched', word: 'dog' },
        { status: 'unmatched', word: 'is' },
        { status: 'unmatched', word: 'big' },
      ]);
    });

    it('converts text to lowercase', () => {
      const result = createWordsList('The Dog Is Big');
      expect(result).toEqual([
        { status: 'unmatched', word: 'the' },
        { status: 'unmatched', word: 'dog' },
        { status: 'unmatched', word: 'is' },
        { status: 'unmatched', word: 'big' },
      ]);
    });

    it('handles single word', () => {
      const result = createWordsList('hello.');
      expect(result).toEqual([{ status: 'unmatched', word: 'hello' }]);
    });

    it('handles empty string', () => {
      const result = createWordsList('');
      expect(result).toEqual([{ status: 'unmatched', word: '' }]);
    });

    it('handles text with only period', () => {
      const result = createWordsList('.');
      expect(result).toEqual([{ status: 'unmatched', word: '' }]);
    });

    it('handles multiple periods', () => {
      const result = createWordsList('the. dog. is.');
      expect(result).toEqual([
        { status: 'unmatched', word: 'the' },
        { status: 'unmatched', word: 'dog' },
        { status: 'unmatched', word: 'is' },
      ]);
    });
  });

  describe('updateMatchedWords', () => {
    let wordsToMatch: MatchedWordsProps[];

    beforeEach(() => {
      wordsToMatch = createWordsList('the dog is big');
    });

    it('returns unchanged list when no spoken text', () => {
      const result = updateMatchedWords(wordsToMatch, []);
      expect(result).toEqual(wordsToMatch);
    });

    it('marks first word as matched when spoken', () => {
      const result = updateMatchedWords(wordsToMatch, ['the']);
      expect(result).toEqual([
        { status: 'matched', word: 'the' },
        { status: 'unmatched', word: 'dog' },
        { status: 'unmatched', word: 'is' },
        { status: 'unmatched', word: 'big' },
      ]);
    });

    it('marks multiple words as matched in order', () => {
      const result = updateMatchedWords(wordsToMatch, ['the', 'dog', 'is']);
      expect(result).toEqual([
        { status: 'matched', word: 'the' },
        { status: 'matched', word: 'dog' },
        { status: 'matched', word: 'is' },
        { status: 'unmatched', word: 'big' },
      ]);
    });

    it('skips words that are not matched', () => {
      const result = updateMatchedWords(wordsToMatch, ['dog']);
      expect(result).toEqual([
        { status: 'skipped', word: 'the' },
        { status: 'matched', word: 'dog' },
        { status: 'unmatched', word: 'is' },
        { status: 'unmatched', word: 'big' },
      ]);
    });

    it('skips multiple words before first match', () => {
      const result = updateMatchedWords(wordsToMatch, ['is']);
      expect(result).toEqual([
        { status: 'skipped', word: 'the' },
        { status: 'skipped', word: 'dog' },
        { status: 'matched', word: 'is' },
        { status: 'unmatched', word: 'big' },
      ]);
    });

    it('handles spoken word that does not exist in list', () => {
      const result = updateMatchedWords(wordsToMatch, ['foo']);
      expect(result).toEqual(wordsToMatch);
    });

    it('only matches first occurrence of word', () => {
      const wordsWithDuplicates = createWordsList('the dog the big');
      const result = updateMatchedWords(wordsWithDuplicates, ['the']);
      expect(result).toEqual([
        { status: 'matched', word: 'the' },
        { status: 'unmatched', word: 'dog' },
        { status: 'unmatched', word: 'the' },
        { status: 'unmatched', word: 'big' },
      ]);
    });

    it('matches second occurrence after first is already matched', () => {
      const wordsWithDuplicates = createWordsList('the dog the big');
      const result = updateMatchedWords(wordsWithDuplicates, [
        'the',
        'dog',
        'the',
      ]);
      expect(result).toEqual([
        { status: 'matched', word: 'the' },
        { status: 'matched', word: 'dog' },
        { status: 'matched', word: 'the' },
        { status: 'unmatched', word: 'big' },
      ]);
    });

    it('does not mutate original array', () => {
      const original = [...wordsToMatch];
      updateMatchedWords(wordsToMatch, ['the']);
      expect(wordsToMatch).toEqual(original);
    });

    it('ignores already matched words in spoken text', () => {
      let result = updateMatchedWords(wordsToMatch, ['the']);
      result = updateMatchedWords(result, ['the']);
      // 'the' is already matched, so it should skip to 'dog'
      expect(result).toEqual([
        { status: 'matched', word: 'the' },
        { status: 'unmatched', word: 'dog' },
        { status: 'unmatched', word: 'is' },
        { status: 'unmatched', word: 'big' },
      ]);
    });

    it('handles all words matched', () => {
      const result = updateMatchedWords(wordsToMatch, [
        'the',
        'dog',
        'is',
        'big',
      ]);
      expect(result).toEqual([
        { status: 'matched', word: 'the' },
        { status: 'matched', word: 'dog' },
        { status: 'matched', word: 'is' },
        { status: 'matched', word: 'big' },
      ]);
    });

    it('handles extra spoken words beyond list', () => {
      const result = updateMatchedWords(wordsToMatch, [
        'the',
        'dog',
        'is',
        'big',
        'extra',
      ]);
      expect(result).toEqual([
        { status: 'matched', word: 'the' },
        { status: 'matched', word: 'dog' },
        { status: 'matched', word: 'is' },
        { status: 'matched', word: 'big' },
      ]);
    });
  });
});
