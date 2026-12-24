import { describe, it, expect } from 'vitest';
import { ApiError } from '../src/utils/ApiError.js';

describe('ApiError', () => {
  it('keeps the status code and message', () => {
    const err = new ApiError(404, 'Not found');
    expect(err).toBeInstanceOf(Error);
    expect(err.statusCode).toBe(404);
    expect(err.message).toBe('Not found');
    expect(err.errors).toBeUndefined();
  });

  it('keeps extra error details', () => {
    const details = [{ field: 'email' }];
    expect(new ApiError(400, 'Bad input', details).errors).toEqual(details);
  });
});
