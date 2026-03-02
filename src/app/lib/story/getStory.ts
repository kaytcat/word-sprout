import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import { notFound } from 'next/navigation';
import { z } from 'zod';

import { StoryItem } from './types';

const storyIdSchema = z
  .string()
  .min(1)
  .regex(/^[a-zA-Z0-9_-]+$/);

export default async function getStory(id: string): Promise<StoryItem[]> {
  // Validate ID to prevent path traversal attacks
  const validatedId = storyIdSchema.parse(id);

  console.log("SHOULDN'T reach here");
  try {
    const raw = await fs.readFile(
      path.join(
        process.cwd(),
        'src',
        'app',
        'content',
        'stories',
        `${validatedId}.json`,
      ),
      'utf-8',
    );

    return JSON.parse(raw) as StoryItem[];
  } catch (err: unknown) {
    if (
      err instanceof Error &&
      (err as NodeJS.ErrnoException).code === 'ENOENT'
    ) {
      notFound();
    }
    throw err;
  }
}
