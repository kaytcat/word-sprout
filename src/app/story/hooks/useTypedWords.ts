import { useEffect, useState } from 'react';

const useTypedWords = (): string => {
  const [words, setWords] = useState<string>('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const { key } = e;
      // Log printable characters and common editing keys
      const isPrintable = key.length === 1;
      const keyIsBackspace = key === 'Backspace';

      if (isPrintable || keyIsBackspace) {
        setWords((prev: string) => {
          if (keyIsBackspace) {
            return prev.slice(0, -1);
          }
          return prev + key.toLowerCase();
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return words;
};

export default useTypedWords;
