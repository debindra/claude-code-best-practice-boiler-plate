import type { ErrorHandler } from 'hono';
import { AppError, errorBody } from '../lib/errors.js';

/** Turns any thrown error into the one JSON error shape the API uses. */
export const errorHandler: ErrorHandler = (err, c) => {
  if (err instanceof AppError) {
    for (const [name, value] of Object.entries(err.headers)) c.header(name, value);
    return c.json(errorBody(err.code, err.message), err.status);
  }
  console.error(err);
  return c.json(errorBody('internal_error', 'Something went wrong.'), 500);
};
