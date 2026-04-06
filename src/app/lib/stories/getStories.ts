import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';

import { StoryItem } from './types';

const indexPath = path.join(
  process.cwd(),
  'src',
  'app',
  'content',
  'stories',
  'index.json',
);

export default async function getStories(): Promise<StoryItem[]> {
  try {
    const raw = await fs.readFile(indexPath, 'utf-8');
    return JSON.parse(raw) as StoryItem[];
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Failed to parse stories index: ${error.message}`);
    }

    if (error instanceof Error && error.message.includes('ENOENT')) {
      throw new Error(`Stories index file not found at ${indexPath}`);
    }

    throw new Error(
      `Failed to read stories: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  }
}
