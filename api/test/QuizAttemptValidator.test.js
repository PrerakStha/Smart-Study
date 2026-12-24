import { describe, it, expect } from 'vitest';
import { submitQuizAttemptSchema } from '../src/validators/quizAttempt.validator.js';

const id = '507f1f77bcf86cd799439011';
const check = (data) => submitQuizAttemptSchema.safeParse(data).success;

describe('quiz attempt validator', () => {
  it('accepts a skipped answer', () => {
    expect(check({ quizId: id, answers: [{ questionId: id, selectedIndex: null }] })).toBe(true);
  });

  it('rejects a bad quiz id', () => {
    expect(check({ quizId: 'abc', answers: [] })).toBe(false);
  });

  it('rejects an option number above 3', () => {
    expect(check({ quizId: id, answers: [{ questionId: id, selectedIndex: 4 }] })).toBe(false);
  });
});