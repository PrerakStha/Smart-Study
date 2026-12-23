import { describe, it, expect } from 'vitest';
import jwt from 'jsonwebtoken';
import { signToken, verifyToken } from '../src/utils/jwt.js';

const user = { _id: { toString: () => 'user123' }, role: 'student' };

describe('jwt helpers', () => {
  it('keeps the user id and role in the token', () => {
    const data = verifyToken(signToken(user));
    expect(data.sub).toBe('user123');
    expect(data.role).toBe('student');
  });

  it('sets an expiry time', () => {
    const data = verifyToken(signToken(user));
    expect(data.exp).toBeGreaterThan(data.iat);
  });

  it('rejects a token signed with another secret', () => {
    const fake = jwt.sign({ sub: 'user123' }, 'wrong-secret');
    expect(() => verifyToken(fake)).toThrow('invalid signature');
  });

  it('rejects an expired token', () => {
    const old = jwt.sign({ sub: 'user123' }, process.env.JWT_SECRET, { expiresIn: -10 });
    expect(() => verifyToken(old)).toThrow('jwt expired');
  });
});
