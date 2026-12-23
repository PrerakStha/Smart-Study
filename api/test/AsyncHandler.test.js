import { describe, it, expect, vi } from 'vitest';
import { asyncHandler } from '../src/utils/asyncHandler.js';

describe('asyncHandler', () => {
  it('passes a failure to next', async () => {
    const error = new Error('boom');
    const next = vi.fn();
    await asyncHandler(async () => { throw error; })({}, {}, next);
    expect(next).toHaveBeenCalledWith(error);
  });

  it('does not call next on success', async () => {
    const next = vi.fn();
    await asyncHandler(async () => {})({}, {}, next);
    expect(next).not.toHaveBeenCalled();
  });
});
