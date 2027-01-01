import { z } from 'zod';

export const createNoteBody = z.object({
  title: z.string().trim().min(1).max(200),
  body: z.string().max(5000).default(''),
});
