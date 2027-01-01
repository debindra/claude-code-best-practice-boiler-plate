// LEGACY. Still live because old clients call GET /notes, but do not copy this style.
// It checks the token by hand, builds its own error JSON and returns a bare array.
// New routes live in src/api/, use requireAuth, the zod schemas and src/lib/errors.ts.
import { Hono } from 'hono';
import { findUserIdByToken } from '../auth/session.js';
import type { AppEnv } from '../types.js';

export const legacyRoutes = new Hono<AppEnv>().get('/notes', (c) => {
  const auth = c.req.header('Authorization');
  if (!auth) return c.json({ message: 'no token' }, 401);
  const userId = findUserIdByToken(c.get('db'), auth.replace('Bearer ', ''));
  if (!userId) return c.json({ message: 'bad token' }, 401);
  const rows = c.get('db').prepare('SELECT id, title FROM notes WHERE user_id = ?').all(userId);
  return c.json(rows);
});
