import { MatchedWordsProps } from '@/lib/story/types';

/**
 * Creates a list of words from the given text.
 * @param text The text to create the words list from.
 * @returns The list of words.
 */
export const createWordsList = (text: string): MatchedWordsProps[] => {
  return text
    .replaceAll(/[.?!]/g, '')
    .toLowerCase()
    .split(' ')
    .map(
      (word): MatchedWordsProps => ({
        status: 'unmatched',
        word,
      }),
    );
};

/**
 * Updates the matched words list based on the spoken text.
 * @param wordsToMatch The list of words to match against.
 * @param spokenText The text that has been spoken.
 * @returns The updated list of matched words.
 */
export const updateMatchedWords = (
  wordsToMatch: MatchedWordsProps[],
  spokenText: string[],
): MatchedWordsProps[] => {
  return spokenText.reduce((acc: MatchedWordsProps[], text) => {
    // Find first unmatched word
    const matchedIndex = acc.findIndex(
      ({ word, status }) => word === text && status === 'unmatched',
    );

    // If found, update its status
    if (matchedIndex !== -1) {
      // Create new array with updated matched word
      return acc.map((item, index) => {
        if (index === matchedIndex) {
          return { ...item, status: 'matched' };
        }
        // Mark words before matched word as skipped
        if (index < matchedIndex && item.status === 'unmatched') {
          return { ...item, status: 'skipped' };
        }
        return item;
      });
    }

    return acc;
  }, wordsToMatch);
};
