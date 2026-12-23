import { describe, it, expect, vi } from 'vitest';
import { protect } from '../src/middleware/auth.middleware.js';
import { signToken } from '../src/utils/jwt.js';
import { User } from '../src/models/User.js';

const run = async (authorization) => {
  const req = { headers: { authorization } };
  const next = vi.fn();
  await protect(req, {}, next);
  return { req, next };
};

describe('protect', () => {
  it('rejects a request with no token', async () => {
    const { next } = await run();
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  it('rejects a bad token', async () => {
    const { next } = await run('Bearer nonsense');
    expect(next.mock.calls[0][0].message).toBe('Invalid token');
  });

  it('attaches the user for a good token', async () => {
    const user = { _id: 'u1', role: 'student' };
    vi.spyOn(User, 'findById').mockResolvedValue(user);
    const { req, next } = await run(`Bearer ${signToken(user)}`);
    expect(req.user).toBe(user);
    expect(next).toHaveBeenCalledWith();
  });
});
