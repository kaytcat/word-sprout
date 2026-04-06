import fs from 'node:fs/promises';
import path from 'node:path';
import getStories from './getStories';
import { StoryItem } from './types';

jest.mock('node:fs/promises');

jest.mock('node:path', () => ({
  join: jest.fn(() => '/mock/path/to/index.json'),
}));

describe('getStories', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should read and parse the stories index file', async () => {
    const mockStories: StoryItem[] = [
      { id: '1', label: 'Story label', src: '', title: 'Story 1' },
      { id: '2', label: 'Story label', src: '', title: 'Story 2' },
    ];

    (fs.readFile as jest.Mock).mockResolvedValue(JSON.stringify(mockStories));

    const result = await getStories();

    expect(result).toEqual(mockStories);
    expect(fs.readFile).toHaveBeenCalledWith(
      '/mock/path/to/index.json',
      'utf-8',
    );
  });

  it('should throw error with message when file does not exist', async () => {
    const error = new Error('ENOENT: no such file or directory');
    (fs.readFile as jest.Mock).mockRejectedValue(error);

    await expect(getStories()).rejects.toThrow(
      'Stories index file not found at',
    );
  });

  it('should throw error when JSON is invalid', async () => {
    (fs.readFile as jest.Mock).mockResolvedValue('invalid json {]');

    await expect(getStories()).rejects.toThrow(
      'Failed to parse stories index:',
    );
  });

  it('should return empty array for empty JSON array', async () => {
    (fs.readFile as jest.Mock).mockResolvedValue('[]');

    const result = await getStories();

    expect(result).toEqual([]);
  });

  it('should throw generic error for unknown errors', async () => {
    (fs.readFile as jest.Mock).mockRejectedValue(new Error('Unexpected error'));

    await expect(getStories()).rejects.toThrow(
      'Failed to read stories: Unexpected error',
    );
  });
});
