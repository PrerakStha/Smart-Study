import { describe, it, expect, vi, afterEach } from 'vitest';
import { getFlashcardDeck, setFlashcardProgress } from '../src/controllers/flashcard.controller.js';
import { Document } from '../src/models/Document.js';
import { Flashcard } from '../src/models/Flashcard.js';
import { FlashcardProgress } from '../src/models/FlashcardProgress.js';

const id = '507f1f77bcf86cd799439011';

const run = async (handler, params, body) => {
  const res = { json: vi.fn() };
  const next = vi.fn();
  await handler({ params, body, user: { _id: 'u1' } }, res, next);
  return { res, next };
};

afterEach(() => vi.restoreAllMocks());

describe('getFlashcardDeck', () => {
  it('returns 404 for an invalid id', async () => {
    const { next } = await run(getFlashcardDeck, { documentId: 'abc' });
    expect(next.mock.calls[0][0].statusCode).toBe(404);
  });

  it("returns 404 for another user's document", async () => {
    vi.spyOn(Document, 'findOne').mockResolvedValue(null);
    const { next } = await run(getFlashcardDeck, { documentId: id });
    expect(next.mock.calls[0][0].statusCode).toBe(404);
  });

  it('marks unreviewed cards as new', async () => {
    vi.spyOn(Document, 'findOne').mockResolvedValue({ _id: id, fileName: 'db.pdf' });
    vi.spyOn(Flashcard, 'find').mockReturnValue({
      sort: async () => [{ _id: 'c1', front: 'Q', back: 'A' }],
    });
    vi.spyOn(FlashcardProgress, 'find').mockResolvedValue([]);
    vi.spyOn(Flashcard, 'countDocuments').mockResolvedValue(1);
    vi.spyOn(FlashcardProgress, 'countDocuments').mockResolvedValue(0);

    const { res } = await run(getFlashcardDeck, { documentId: id });
    const { data } = res.json.mock.calls[0][0];
    expect(data.cards[0].status).toBe('new');
    expect(data.counts.unreviewed).toBe(1);
  });
});

describe('setFlashcardProgress', () => {
  it('rejects an unknown status', async () => {
    const { next } = await run(setFlashcardProgress, { flashcardId: id }, { status: 'done' });
    expect(next.mock.calls[0][0].statusCode).toBe(400);
  });

  it("blocks another user's card", async () => {
    vi.spyOn(Flashcard, 'findById').mockResolvedValue({ _id: id, documentId: id });
    vi.spyOn(Document, 'exists').mockResolvedValue(null);
    const save = vi.spyOn(FlashcardProgress, 'findOneAndUpdate');

    const { next } = await run(setFlashcardProgress, { flashcardId: id }, { status: 'mastered' });
    expect(next.mock.calls[0][0].statusCode).toBe(404);
    expect(save).not.toHaveBeenCalled();
  });

  it('saves the status', async () => {
    vi.spyOn(Flashcard, 'findById').mockResolvedValue({ _id: id, documentId: id });
    vi.spyOn(Document, 'exists').mockResolvedValue(true);
    const save = vi.spyOn(FlashcardProgress, 'findOneAndUpdate').mockResolvedValue({});
    vi.spyOn(Flashcard, 'countDocuments').mockResolvedValue(1);
    vi.spyOn(FlashcardProgress, 'countDocuments').mockResolvedValue(0);

    const { res } = await run(setFlashcardProgress, { flashcardId: id }, { status: 'mastered' });
    expect(save).toHaveBeenCalled();
    expect(res.json.mock.calls[0][0].data.status).toBe('mastered');
  });
});
