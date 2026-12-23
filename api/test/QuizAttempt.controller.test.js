import { describe, it, expect, vi, beforeEach } from 'vitest';
import { submitQuizAttempt, listQuizAttempts, getQuizAttempt } from '../src/controllers/quizAttempt.controller.js';
import * as service from '../src/services/quizAttempt.service.js';

vi.mock('../src/services/quizAttempt.service.js', () => ({
  submitAttempt: vi.fn(),
  listAttempts: vi.fn(),
  getAttempt: vi.fn(),
}));

const user = { _id: 'u1' };

const run = async (handler, req) => {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
  const next = vi.fn();
  await handler({ user, ...req }, res, next);
  return { res, next };
};

beforeEach(() => vi.resetAllMocks());

describe('quiz attempt controller', () => {
  it('returns 201 after saving an attempt', async () => {
    service.submitAttempt.mockResolvedValue({ id: 'a1' });
    const { res } = await run(submitQuizAttempt, { body: { quizId: 'q1' } });
    expect(service.submitAttempt).toHaveBeenCalledWith(user, { quizId: 'q1' });
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('passes the filters when listing', async () => {
    service.listAttempts.mockResolvedValue([]);
    await run(listQuizAttempts, { query: { documentId: 'd1' } });
    expect(service.listAttempts).toHaveBeenCalledWith(user, { quizId: undefined, documentId: 'd1' });
  });

  it('forwards errors to next', async () => {
    const error = new Error('Attempt not found');
    service.getAttempt.mockRejectedValue(error);
    const { res, next } = await run(getQuizAttempt, { params: { attemptId: 'a1' } });
    expect(next).toHaveBeenCalledWith(error);
    expect(res.json).not.toHaveBeenCalled();
  });
});