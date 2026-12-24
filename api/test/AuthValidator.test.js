import { describe, it, expect } from 'vitest';
import { registerSchema, loginSchema } from '../src/validators/auth.validator.js';

const good = {
  name: 'Sam',
  email: ' Sam@Test.com ',
  password: 'secret123',
  confirmPassword: 'secret123',
  role: 'student',
};

describe('auth validators', () => {
  it('tidies the email', () => {
    expect(registerSchema.parse(good).email).toBe('sam@test.com');
  });

  it('rejects passwords that do not match', () => {
    const result = registerSchema.safeParse({ ...good, confirmPassword: 'other123' });
    expect(result.success).toBe(false);
  });

  it('rejects a password with no number', () => {
    const result = registerSchema.safeParse({ ...good, password: 'secretpass', confirmPassword: 'secretpass' });
    expect(result.success).toBe(false);
  });

  it('allows login without a role', () => {
    expect(loginSchema.safeParse({ email: 'a@test.com', password: 'x' }).success).toBe(true);
  });
});