import { describe, it, expect, vi, beforeEach } from 'vitest';
import bcrypt from 'bcryptjs';

vi.mock('../src/models/User.js', () => ({
  User: { findById: vi.fn(), findByIdAndUpdate: vi.fn() },
}));

import { User } from '../src/models/User.js';
import { updateProfile, changePassword } from '../src/controllers/auth.controller.js';
import { updateProfileSchema, changePasswordSchema, registerSchema } from '../src/validators/auth.validator.js';

const mockRes = () => {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};
const run = async (handler, req) => {
  const res = mockRes();
  const next = vi.fn();
  await handler(req, res, next);
  return { res, next };
};

describe('updateProfile', () => {
  beforeEach(() => vi.clearAllMocks());

  it('updates only the name of the logged-in user and returns the updated user', async () => {
    const updated = { id: 'u1', name: 'New Name', role: 'student' };
    User.findByIdAndUpdate.mockResolvedValue(updated);

    const { res, next } = await run(updateProfile, { user: { _id: 'u1' }, body: { name: 'New Name' } });

    expect(User.findByIdAndUpdate).toHaveBeenCalledWith('u1', { name: 'New Name' }, { new: true, runValidators: true });
    expect(res.json).toHaveBeenCalledWith({ success: true, message: 'Profile updated', data: { user: updated } });
    expect(next).not.toHaveBeenCalled();
  });
});

describe('changePassword', () => {
  let userDoc;

  beforeEach(() => {
    vi.clearAllMocks();
    userDoc = { passwordHash: bcrypt.hashSync('OldPass123', 4), save: vi.fn().mockResolvedValue() };
    User.findById.mockReturnValue({ select: vi.fn().mockResolvedValue(userDoc) });
  });

  it('changes the password when the current one is right', async () => {
    const { res, next } = await run(changePassword, {
      user: { _id: 'u1' },
      body: { currentPassword: 'OldPass123', newPassword: 'NewPass456' },
    });

    expect(next).not.toHaveBeenCalled();
    expect(userDoc.save).toHaveBeenCalledTimes(1);
    expect(await bcrypt.compare('NewPass456', userDoc.passwordHash)).toBe(true);
    expect(await bcrypt.compare('OldPass123', userDoc.passwordHash)).toBe(false);
    expect(res.json).toHaveBeenCalledWith({ success: true, message: 'Password updated' });
  });

  it('refuses a wrong current password with 400 (never 401, which would log the user out)', async () => {
    const { res, next } = await run(changePassword, {
      user: { _id: 'u1' },
      body: { currentPassword: 'WrongPass1', newPassword: 'NewPass456' },
    });

    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(400);
    expect(err.errors[0].field).toBe('currentPassword');
    expect(userDoc.save).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it('refuses a new password equal to the current one', async () => {
    const { next } = await run(changePassword, {
      user: { _id: 'u1' },
      body: { currentPassword: 'OldPass123', newPassword: 'OldPass123' },
    });

    expect(next.mock.calls[0][0].statusCode).toBe(400);
    expect(next.mock.calls[0][0].errors[0].field).toBe('newPassword');
    expect(userDoc.save).not.toHaveBeenCalled();
  });
});

describe('auth validators', () => {
  it('profile: trims the name and enforces 2-60 characters', () => {
    expect(updateProfileSchema.parse({ name: '  Aamisham Baral  ' }).name).toBe('Aamisham Baral');
    expect(updateProfileSchema.safeParse({ name: 'A' }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ name: 'x'.repeat(61) }).success).toBe(false);
  });

  it('password change: same strength rules as registration, and no unknown fields kept', () => {
    expect(changePasswordSchema.safeParse({ currentPassword: 'a', newPassword: 'short1' }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ currentPassword: 'a', newPassword: 'onlyletters' }).success).toBe(false);
    const ok = changePasswordSchema.parse({ currentPassword: 'a', newPassword: 'GoodPass1', role: 'admin' });
    expect(ok).toEqual({ currentPassword: 'a', newPassword: 'GoodPass1' });
  });

  it('registration only accepts student or teacher (the foreign "tutor" role is gone)', () => {
    const base = { name: 'Test User', email: 'a@b.co', password: 'GoodPass1', confirmPassword: 'GoodPass1' };
    expect(registerSchema.safeParse({ ...base, role: 'student' }).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, role: 'teacher' }).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, role: 'tutor' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, role: 'admin' }).success).toBe(false);
  });
});
