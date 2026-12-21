import { ApiError } from './ApiError.js';

// Checks req.body against a zod schema; same error shape as the auth routes
export const validateBody = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const errors = result.error.issues.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    }));
    throw new ApiError(400, errors[0]?.message || 'Validation failed', errors);
  }
  req.body = result.data;
  next();
};