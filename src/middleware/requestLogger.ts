import { createMiddleware } from 'hono/factory';

/** Prints one line per request. Silent while tests run. */
export const requestLogger = createMiddleware(async (c, next) => {
  const started = Date.now();
  await next();
  if (process.env.NODE_ENV === 'test') return;
  console.log(`${c.req.method} ${c.req.path} ${c.res.status} ${Date.now() - started}ms`);
});
