import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';
import { validate } from '../src/middleware/validate.middleware.js';

const check = validate(z.object({ email: z.string().trim().email() }));

describe('validate', () => {
  it('cleans good input', () => {
    const req = { body: { email: '  a@test.com ' } };
    const next = vi.fn();
    check(req, {}, next);
    expect(req.body.email).toBe('a@test.com');
    expect(next).toHaveBeenCalledWith();
  });

  it('rejects bad input', () => {
    const next = vi.fn();
    check({ body: { email: 'nope' } }, {}, next);
    expect(next.mock.calls[0][0].statusCode).toBe(400);
  });
});