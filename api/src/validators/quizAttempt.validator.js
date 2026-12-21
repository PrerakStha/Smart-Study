import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const submitQuizAttemptSchema = z.object({
  quizId: objectId,
  timeTakenSeconds: z.number().int().min(0).max(86400).optional(),
  answers: z
    .array(
      z.object({
        questionId: objectId,
        selectedIndex: z.number().int().min(0).max(3).nullable().optional(),
      })
    )
    .max(200),
});