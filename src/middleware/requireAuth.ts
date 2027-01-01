import { createMiddleware } from 'hono/factory';
import { findUserIdByToken } from '../auth/session.js';
import { unauthorized } from '../lib/errors.js';
import type { AppEnv } from '../types.js';

/** Requires `Authorization: Bearer <session token>` and stores the user id on the request. */
export const requireAuth = createMiddleware<AppEnv>(async (c, next) => {
  const header = c.req.header('Authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const userId = token ? findUserIdByToken(c.get('db'), token) : null;
  if (userId === null) throw unauthorized();
  c.set('userId', userId);
  await next();
});
