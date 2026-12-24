import { describe, it, expect, vi, afterEach } from 'vitest';
import { submitAttempt } from '../src/services/quizAttempt.service.js';
import { Quiz } from '../src/models/Quiz.js';
import { Question } from '../src/models/Question.js';
import { QuizAttempt } from '../src/models/QuizAttempt.js';

const id = '507f1f77bcf86cd799439011';

afterEach(() => vi.restoreAllMocks());

describe('submitAttempt', () => {
  it('counts a skipped question as wrong', async () => {
    vi.spyOn(Quiz, 'findOne').mockResolvedValue({ _id: id, documentId: id });
    vi.spyOn(Question, 'find').mockReturnValue({
      sort: async () => [{ _id: 'q1', correctIndex: 1 }, { _id: 'q2', correctIndex: 2 }],
    });
    vi.spyOn(QuizAttempt, 'create').mockImplementation(async (data) => ({ _id: 'a1', ...data }));

    const result = await submitAttempt({ _id: 'u1' }, { quizId: id, answers: [{ questionId: 'q1', selectedIndex: 1 }] });
    expect(result.score).toBe(1);
    expect(result.percentage).toBe(50);
  });
});