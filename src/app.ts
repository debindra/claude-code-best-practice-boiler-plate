import { Hono } from 'hono';
import { authRoutes } from './api/auth.js';
import { healthRoutes } from './api/health.js';
import { notesRoutes } from './api/notes.js';
import type { Db } from './db.js';
import { legacyRoutes } from './legacy/notes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { rateLimiter, type RateLimitOptions } from './middleware/rateLimiter.js';
import { requestLogger } from './middleware/requestLogger.js';
import type { AppEnv } from './types.js';

/** Builds the API around one database, so tests can pass in their own. */
export function createApp(db: Db, options: { rateLimit?: Partial<RateLimitOptions> } = {}) {
  const app = new Hono<AppEnv>();
  app.onError(errorHandler);
  app.use(requestLogger);
  app.use(async (c, next) => {
    c.set('db', db);
    await next();
  });
  app.use(rateLimiter(options.rateLimit));
  app.route('/', healthRoutes);
  app.route('/', authRoutes);
  app.route('/', notesRoutes);
  app.route('/', legacyRoutes);
  return app;
}
