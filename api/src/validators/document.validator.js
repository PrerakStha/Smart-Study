import { z } from 'zod';

const flag = z
  .enum(['true', 'false'])
  .default('true')
  .transform((v) => v === 'true');

export const uploadOptionsSchema = z
  .object({ summary: flag, quiz: flag, flashcards: flag })
  .refine((o) => o.summary || o.quiz || o.flashcards, {
    message: 'Choose at least one thing to generate',
    path: ['generate'],
  });
  
export const renameDocumentSchema = z.object({
  fileName: z.string().trim().min(1, 'Enter a name').max(255, 'Name is too long'),
});