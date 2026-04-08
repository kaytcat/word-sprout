import { z } from 'zod';

import mergeOverlap from '../utils/mergeOverlaps';

// Validate server messages
const serverMessageSchema = z.object({
  text: z.string().optional(),
  type: z.string(),
});

export const MessageEventHandler = (
  event: MessageEvent,
  setSpokenText: React.Dispatch<React.SetStateAction<string[]>>,
) => {
  try {
    const parsed = JSON.parse(event.data);
    const validated = serverMessageSchema.parse(parsed);

    const text = validated.text;
    if (!text) return;

    setSpokenText((prev: string[]) => {
      const results = mergeOverlap(prev, text.split(' '));
      return results;
    });
  } catch (err) {
    console.error('Invalid message from server:', err);
  }
};
