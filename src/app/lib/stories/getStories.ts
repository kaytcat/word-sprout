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
  const raw = await fs.readFile(indexPath, 'utf-8');

  return JSON.parse(raw) as StoryItem[];
}
