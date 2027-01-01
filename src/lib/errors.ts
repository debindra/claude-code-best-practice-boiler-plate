/**
 * Every error the API returns on purpose is an AppError.
 * New code uses the helpers below. It never throws raw strings.
 */
export class AppError extends Error {
  constructor(
    readonly status: 400 | 401 | 404 | 429 | 500,
    readonly code: string,
    message: string,
    readonly headers: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const badRequest = (message: string, code = 'bad_request') =>
  new AppError(400, code, message);

export const unauthorized = (message = 'Sign in to continue.', code = 'unauthorized') =>
  new AppError(401, code, message);

export const notFound = (message = 'Not found.', code = 'not_found') =>
  new AppError(404, code, message);

/** Over the rate limit. `retryAfterSeconds` goes into the Retry-After header. */
export const tooManyRequests = (retryAfterSeconds: number) =>
  new AppError(429, 'rate_limited', 'Too many requests. Try again shortly.', {
    'Retry-After': String(retryAfterSeconds),
  });

/** The JSON shape every error response uses. */
export function errorBody(code: string, message: string) {
  return { error: { code, message } };
}
