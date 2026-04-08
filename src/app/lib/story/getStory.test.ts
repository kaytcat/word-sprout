import { notFound } from 'next/navigation';
import getStory from './getStory';

const mockFsReadFile = require('node:fs/promises')
  .readFile as jest.MockedFunction<typeof import('node:fs/promises').readFile>;

jest.mock('node:fs/promises');
jest.mock('next/navigation');

const mockNotFound = notFound as jest.MockedFunction<typeof notFound>;

describe('getStory', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return parsed story for valid ID', async () => {
    const mockStory = {
      content: 'Lorem ipsum',
      id: 'test-story',
      title: 'Test Story',
    };
    mockFsReadFile.mockResolvedValue(JSON.stringify(mockStory));

    const result = await getStory('test-story');

    expect(result).toEqual(mockStory);
    expect(mockFsReadFile).toHaveBeenCalledWith(
      expect.stringContaining('test-story.json'),
      'utf-8',
    );
  });

  it('should throw ZodError for empty ID', async () => {
    await expect(getStory('')).rejects.toThrow();
  });

  it('should throw ZodError for ID with invalid characters', async () => {
    await expect(getStory('test/../story')).rejects.toThrow();
    await expect(getStory('test@story')).rejects.toThrow();
  });

  it('should call notFound when file does not exist', async () => {
    const error = new Error('File not found');
    (error as NodeJS.ErrnoException).code = 'ENOENT';
    mockFsReadFile.mockRejectedValue(error);

    await expect(getStory('nonexistent')).rejects.toThrow('File not found');
    expect(mockNotFound).toHaveBeenCalled();
  });

  it('should rethrow non-ENOENT errors', async () => {
    const error = new Error('Permission denied');
    mockFsReadFile.mockRejectedValue(error);

    await expect(getStory('test-story')).rejects.toThrow('Permission denied');
    expect(mockNotFound).not.toHaveBeenCalled();
  });

  it('should rethrow JSON parse errors', async () => {
    mockFsReadFile.mockResolvedValue('invalid json');

    await expect(getStory('test-story')).rejects.toThrow('invalid json');
  });
});
