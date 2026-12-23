import { describe, it, expect, vi } from 'vitest';
import bcrypt from 'bcryptjs';
import { deleteAccount } from '../src/controllers/profile.controller.js';
import { removeFile } from '../src/services/storage/index.js';
import { User } from '../src/models/User.js';
import { Document } from '../src/models/Document.js';
import { Flashcard } from '../src/models/Flashcard.js';
import { FlashcardProgress } from '../src/models/FlashcardProgress.js';
import { Quiz } from '../src/models/Quiz.js';
import { Question } from '../src/models/Question.js';
import { QuizAttempt } from '../src/models/QuizAttempt.js';
import { Summary } from '../src/models/Summary.js';

vi.mock('../src/services/storage/index.js', () => ({
  removeFile: vi.fn(async () => {}),
}));

describe('deleteAccount', () => {
  it('removes the uploaded files', async () => {
    vi.spyOn(User, 'findById').mockReturnValue({ select: async () => ({ passwordHash: 'x' }) });
    vi.spyOn(bcrypt, 'compare').mockResolvedValue(true);
    vi.spyOn(Document, 'find').mockReturnValue({ select: async () => [{ _id: 'd1', fileUrl: 'a.pdf' }] });
    vi.spyOn(Quiz, 'find').mockReturnValue({ select: async () => [] });
    for (const model of [FlashcardProgress, QuizAttempt, Question, Quiz, Flashcard, Summary, Document]) {
      vi.spyOn(model, 'deleteMany').mockResolvedValue({});
    }
    vi.spyOn(User, 'deleteOne').mockResolvedValue({});

    const res = { json: vi.fn() };
    await deleteAccount({ body: { password: 'ok' }, user: { _id: 'u1' } }, res, vi.fn());

    expect(removeFile).toHaveBeenCalledWith('a.pdf');
    expect(res.json).toHaveBeenCalled();
  });
});