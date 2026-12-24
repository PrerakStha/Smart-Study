import { describe, it, expect, vi } from 'vitest';
import { errorHandler } from '../src/middleware/error.middleware.js';
import { ApiError } from '../src/utils/ApiError.js';

const run = (err) => {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
  errorHandler(err, {}, res, () => {});
  return res;
};

describe('errorHandler', () => {
  it('uses the status of an ApiError', () => {
    expect(run(new ApiError(404, 'Nope')).status).toHaveBeenCalledWith(404);
  });

  it('returns 409 for a duplicate record', () => {
    expect(run({ code: 11000 }).status).toHaveBeenCalledWith(409);
  });

  it('returns 400 for broken JSON', () => {
    expect(run({ type: 'entity.parse.failed' }).status).toHaveBeenCalledWith(400);
  });
});
