import { describe, it, expect, vi } from 'vitest';
import { authorize } from '../src/middleware/role.middleware.js';

const run = (user) => {
  const next = vi.fn();
  authorize('teacher')({ user }, {}, next);
  return next;
};

describe('authorize', () => {
  it('allows the right role', () => {
    expect(run({ role: 'teacher' })).toHaveBeenCalledWith();
  });

  it('blocks the wrong role', () => {
    expect(run({ role: 'student' }).mock.calls[0][0].statusCode).toBe(403);
  });

  it('blocks a missing user', () => {
    expect(run().mock.calls[0][0].statusCode).toBe(403);
  });
});
