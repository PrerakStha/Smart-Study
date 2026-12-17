
import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';

import { validate } from '../middleware/validate.middleware.js';

const schema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().toLowerCase().email(),
});

describe('validate middleware', () => {
  it('accepts valid request data', () => {
    const req = {
      body: {
        name: 'Riwaj Shrestha',
        email: 'riwaj@example.com',
      },
    };

    const next = vi.fn();

    validate(schema)(req, {}, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.body).toEqual({
      name: 'Riwaj Shrestha',
      email: 'riwaj@example.com',
    });
  });

  it('trims whitespace and normalises email', () => {
    const req = {
      body: {
        name: '  Riwaj Shrestha  ',
        email: '  RIWAJ@EXAMPLE.COM  ',
      },
    };

    const next = vi.fn();

    validate(schema)(req, {}, next);

    expect(req.body).toEqual({
      name: 'Riwaj Shrestha',
      email: 'riwaj@example.com',
    });
  });

  it('rejects invalid email addresses', () => {
    const req = {
      body: {
        name: 'Riwaj',
        email: 'invalid-email',
      },
    };

    const next = vi.fn();

    validate(schema)(req, {}, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: 'Validation failed',
      })
    );
  });

  it('rejects missing required fields', () => {
    const req = {
      body: {
        name: 'Riwaj',
      },
    };

    const next = vi.fn();

    validate(schema)(req, {}, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        errors: expect.arrayContaining([
          expect.objectContaining({
            field: 'email',
          }),
        ]),
      })
    );
  });

  it('rejects names shorter than two characters', () => {
    const req = {
      body: {
        name: 'R',
        email: 'riwaj@example.com',
      },
    };

    const next = vi.fn();

    validate(schema)(req, {}, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: 'Validation failed',
      })
    );
  });

  it('does not continue when validation fails', () => {
    const req = {
      body: {
        name: '',
        email: 'wrong',
      },
    };

    const next = vi.fn();

    validate(schema)(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeDefined();
  });
});
