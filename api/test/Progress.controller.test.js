import { describe, it, expect, vi, afterEach } from 'vitest';
import { getStudyStreak, resetFlashcardProgress } from '../src/controllers/progress.controller.js';
import { Document } from '../src/models/Document.js';
import { FlashcardProgress } from '../src/models/FlashcardProgress.js';
import { QuizAttempt } from '../src/models/QuizAttempt.js';

const id = '507f1f77bcf86cd799439011';

const run = async (handler, params = {}) => {
  const res = { json: vi.fn() };
  const next = vi.fn();
  await handler({ params, user: { _id: 'u1' } }, res, next);
  return { res, next };
};

afterEach(() => vi.restoreAllMocks());

describe('getStudyStreak', () => {
  it('counts today from a quiz attempt', async () => {
    vi.spyOn(QuizAttempt, 'find').mockReturnValue({ select: async () => [{ createdAt: new Date() }] });
    vi.spyOn(FlashcardProgress, 'find').mockReturnValue({ select: async () => [] });

    const { res } = await run(getStudyStreak);
    expect(res.json.mock.calls[0][0].data.streak).toBe(1);
  });
});

describe('resetFlashcardProgress', () => {
  it('returns 404 for an invalid id', async () => {
    const { next } = await run(resetFlashcardProgress, { documentId: 'abc' });
    expect(next.mock.calls[0][0].statusCode).toBe(404);
  });

  it("does not delete for another user's document", async () => {
    vi.spyOn(Document, 'exists').mockResolvedValue(null);
    const remove = vi.spyOn(FlashcardProgress, 'deleteMany');

    const { next } = await run(resetFlashcardProgress, { documentId: id });
    expect(next.mock.calls[0][0].statusCode).toBe(404);
    expect(remove).not.toHaveBeenCalled();
  });

  it('reports how many marks were cleared', async () => {
    vi.spyOn(Document, 'exists').mockResolvedValue(true);
    vi.spyOn(FlashcardProgress, 'deleteMany').mockResolvedValue({ deletedCount: 3 });

    const { res } = await run(resetFlashcardProgress, { documentId: id });
    expect(res.json.mock.calls[0][0].data.cleared).toBe(3);
  });
});
