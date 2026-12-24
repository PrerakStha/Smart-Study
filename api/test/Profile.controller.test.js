import { describe, it, expect, vi, afterEach } from 'vitest';
import bcrypt from 'bcryptjs';
import { changeEmail, deleteAccount } from '../src/controllers/profile.controller.js';
import { User } from '../src/models/User.js';

const run = async (handler, body) => {
  const res = { json: vi.fn() };
  const next = vi.fn();
  await handler({ body, user: { _id: 'u1' } }, res, next);
  return { res, next };
};

const fakeUser = (passwordOk) => {
  const user = { _id: 'u1', email: 'old@test.com', passwordHash: 'x', save: vi.fn() };
  vi.spyOn(User, 'findById').mockReturnValue({ select: async () => user });
  vi.spyOn(bcrypt, 'compare').mockResolvedValue(passwordOk);
  return user;
};

const body = { email: 'new@test.com', currentPassword: 'secret' };

afterEach(() => vi.restoreAllMocks());

describe('changeEmail', () => {
  it('rejects a bad email', async () => {
    const { next } = await run(changeEmail, { email: 'nope' });
    expect(next.mock.calls[0][0].statusCode).toBe(400);
  });

  it('rejects a wrong password', async () => {
    const user = fakeUser(false);
    const { next } = await run(changeEmail, body);
    expect(next.mock.calls[0][0].message).toBe('Current password is incorrect');
    expect(user.save).not.toHaveBeenCalled();
  });

  it('rejects an email already in use', async () => {
    fakeUser(true);
    vi.spyOn(User, 'exists').mockResolvedValue(true);
    const { next } = await run(changeEmail, body);
    expect(next.mock.calls[0][0].statusCode).toBe(409);
  });
});

describe('deleteAccount', () => {
  it('deletes nothing when the password is wrong', async () => {
    fakeUser(false);
    const remove = vi.spyOn(User, 'deleteOne');
    const { next } = await run(deleteAccount, { password: 'bad' });
    expect(next.mock.calls[0][0].statusCode).toBe(400);
    expect(remove).not.toHaveBeenCalled();
  });
});