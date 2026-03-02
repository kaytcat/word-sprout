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

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default async function getStories(): Promise<StoryItem[]> {
  // await sleep(2000);

  const raw = await fs.readFile(indexPath, 'utf-8');

  return JSON.parse(raw) as StoryItem[];
}
