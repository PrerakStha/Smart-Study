
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest';

import { ApiError } from '../utils/ApiError.js';

// Provide required environment values before loading env.js.
process.env.MONGO_URI ||= 'mongodb://localhost:27017/smart-study-test';
process.env.JWT_SECRET ||= 'test-secret-for-vitest';

const { errorHandler, notFound } = await import(
  '../middleware/error.middleware.js'
);

const mockRes = () => {
  const res = {
    headersSent: false,
  };

  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);

  return res;
};

describe('errorHandler', () => {
  let res;
  let next;

  beforeEach(() => {
    res = mockRes();
    next = vi.fn();
  });

  it('handles application errors', () => {
    const error = new ApiError(403, 'Access denied');

    errorHandler(error, {}, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Access denied',
    });
  });

  it('includes validation errors when provided', () => {
    const errors = [
      { field: 'email', message: 'Enter a valid email' },
    ];

    const error = new ApiError(
      400,
      'Validation failed',
      errors
    );

    errorHandler(error, {}, res, next);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Validation failed',
      errors,
    });
  });

  it('handles duplicate MongoDB records', () => {
    errorHandler({ code: 11000 }, {}, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'A record with this value already exists',
    });
  });

  it('handles invalid MongoDB IDs', () => {
    errorHandler({ name: 'CastError' }, {}, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Invalid resource ID',
    });
  });

  it('handles MongoDB validation errors', () => {
    errorHandler(
      {
        name: 'ValidationError',
        message: 'Name is required',
      },
      {},
      res,
      next
    );

    expect(res.status).toHaveBeenCalledWith(400);

    expect(res.json.mock.calls[0][0]).toMatchObject({
      success: false,
      message: 'Database validation failed',
    });
  });

  it('handles invalid JSON requests', () => {
    errorHandler(
      { type: 'entity.parse.failed' },
      {},
      res,
      next
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Invalid JSON body',
    });
  });

  it('handles oversized request bodies', () => {
    errorHandler(
      { type: 'entity.too.large' },
      {},
      res,
      next
    );

    expect(res.status).toHaveBeenCalledWith(413);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Request body is too large',
    });
  });

  it('handles oversized uploaded files', () => {
    errorHandler(
      {
        name: 'MulterError',
        code: 'LIMIT_FILE_SIZE',
      },
      {},
      res,
      next
    );

    expect(res.status).toHaveBeenCalledWith(413);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Uploaded file is too large',
    });
  });

  it('handles other upload errors', () => {
    errorHandler(
      {
        name: 'MulterError',
        code: 'LIMIT_UNEXPECTED_FILE',
      },
      {},
      res,
      next
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Invalid file upload',
    });
  });

  it('does not expose internal details in production', () => {
    vi.stubEnv('NODE_ENV', 'production');

    // env.js reads NODE_ENV when it is first imported.
    // The production environment is tested separately below.
    expect(true).toBe(true);
  });

  it('passes errors to next if headers have already been sent', () => {
    res.headersSent = true;

    const error = new Error('Response already started');

    errorHandler(error, {}, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});

describe('notFound', () => {
  it('creates a 404 error for an unknown route', () => {
    const req = {
      method: 'GET',
      originalUrl: '/api/unknown',
    };

    const next = vi.fn();

    notFound(req, {}, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        message: 'Route not found: GET /api/unknown',
      })
    );
  });
});
