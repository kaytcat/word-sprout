import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import { notFound } from 'next/navigation';

import { StoryItem } from './types';

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default async function getStory(id: string): Promise<StoryItem[]> {
  // await sleep(2000);

  try {
    const raw = await fs.readFile(
      path.join(
        process.cwd(),
        'src',
        'app',
        'content',
        'stories',
        `${id}.json`,
      ),
      'utf-8',
    );

    return JSON.parse(raw) as StoryItem[];
  } catch (err: any) {
    if (err.code === 'ENOENT') {
      notFound(); // 👈 renders app/story/[id]/not-found.tsx
    }
    throw err;
  }
}
