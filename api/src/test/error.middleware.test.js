
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest';

import { ApiError } from '../utils/ApiError.js';

const mockEnv = vi.hoisted(() => ({
  nodeEnv: 'test',
}));

vi.mock('../config/env.js', () => ({
  env: mockEnv,
}));

import {
  errorHandler,
  notFound,
} from '../middleware/error.middleware.js';

import { validate } from '../middleware/validate.middleware.js';

const mockRes = () => {
  const res = {
    headersSent: false,
  };

  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);

  return res;
};

describe('errorHandler middleware', () => {
  let res;
  let next;
  let consoleErrorSpy;

  beforeEach(() => {
    res = mockRes();
    next = vi.fn();
    mockEnv.nodeEnv = 'test';

    consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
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
      {
        field: 'email',
        message: 'Enter a valid email',
      },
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
    errorHandler(
      { name: 'CastError' },
      {},
      res,
      next
    );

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
    expect(res.json).toHaveBeenCalledWith({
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
    mockEnv.nodeEnv = 'production';

    const error = new Error('Sensitive internal error');

    errorHandler(error, {}, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Something went wrong on our side',
    });
  });

  it('includes error details outside production', () => {
    const error = new Error('Unexpected error');

    errorHandler(error, {}, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Something went wrong on our side',
      detail: 'Unexpected error',
    });
  });

  it('passes errors to next if headers have already been sent', () => {
    res.headersSent = true;

    const error = new Error('Response already started');

    errorHandler(error, {}, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it('logs unexpected server errors', () => {
    const error = new Error('Server failure');

    errorHandler(error, {}, res, next);

    expect(consoleErrorSpy).toHaveBeenCalledWith(error);
  });
});

describe('notFound middleware', () => {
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

describe('validate middleware', () => {
  it('passes validated data to the next middleware', () => {
    const schema = {
      safeParse: vi.fn().mockReturnValue({
        success: true,
        data: {
          name: 'Riwaj',
          email: 'riwaj@example.com',
        },
      }),
    };

    const req = {
      body: {
        name: ' Riwaj ',
        email: 'RIWAJ@example.com',
      },
    };

    const next = vi.fn();

    validate(schema)(req, {}, next);

    expect(req.body).toEqual({
      name: 'Riwaj',
      email: 'riwaj@example.com',
    });

    expect(next).toHaveBeenCalledWith();
  });

  it('passes validation errors to the error handler', () => {
    const schema = {
      safeParse: vi.fn().mockReturnValue({
        success: false,
        error: {
          issues: [
            {
              path: ['email'],
              message: 'Invalid email address',
            },
            {
              path: ['password'],
              message: 'Password is required',
            },
          ],
        },
      }),
    };

    const req = {
      body: {
        email: 'invalid',
        password: '',
      },
    };

    const next = vi.fn();

    validate(schema)(req, {}, next);

    const error = next.mock.calls[0][0];

    expect(error).toBeInstanceOf(ApiError);
    expect(error.statusCode).toBe(400);
    expect(error.message).toBe('Validation failed');
    expect(error.errors).toEqual([
      {
        field: 'email',
        message: 'Invalid email address',
      },
      {
        field: 'password',
        message: 'Password is required',
      },
    ]);
  });
});
