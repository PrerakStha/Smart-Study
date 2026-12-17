
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export const notFound = (req, _res, next) => {
  next(
    new ApiError(
      404,
      `Route not found: ${req.method} ${req.originalUrl}`
    )
  );
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, next) => {
  // If response headers have already been sent,
  // pass the error to Express's default handler.
  if (res.headersSent) {
    return next(err);
  }

  // Application errors
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors && { errors: err.errors }),
    });
  }

  // Duplicate MongoDB records
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A record with this value already exists',
    });
  }

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource ID',
    });
  }

  // MongoDB validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Database validation failed',
    });
  }

  // Invalid JSON request
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON body',
    });
  }

  // Request body too large
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Request body is too large',
    });
  }

  // Uploaded file too large or invalid upload
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        message: 'Uploaded file is too large',
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Invalid file upload',
    });
  }

  // Unexpected server errors
  console.error(err);

  return res.status(500).json({
    success: false,
    message: 'Something went wrong on our side',
    ...(env.nodeEnv !== 'production' && {
      detail: err.message,
    }),
  });
};
