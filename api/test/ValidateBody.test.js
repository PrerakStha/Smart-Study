import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';
import { validateBody } from '../src/utils/validateBody.js';

const check = validateBody(z.object({ name: z.string() }));

describe('validateBody', () => {
  it('accepts good input and removes unknown fields', () => {
    const req = { body: { name: 'Sam', extra: 1 } };
    const next = vi.fn();
    check(req, {}, next);
    expect(req.body).toEqual({ name: 'Sam' });
    expect(next).toHaveBeenCalled();
  });

  it('rejects bad input with a 400', () => {
    const next = vi.fn();
    expect(() => check({ body: {} }, {}, next)).toThrow(
      expect.objectContaining({ statusCode: 400 })
    );
    expect(next).not.toHaveBeenCalled();
  });
});
