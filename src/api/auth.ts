import { Hono } from 'hono';
import { refreshSession } from '../auth/refresh.js';
import { createSession, type Session } from '../auth/session.js';
import { checkLogin } from '../auth/users.js';
import { unauthorized } from '../lib/errors.js';
import type { AppEnv } from '../types.js';
import { parseBody } from './parseBody.js';
import { loginBody, refreshBody } from './schemas/auth.js';

const sessionJson = (s: Session) => ({
  token: s.token,
  refreshToken: s.refreshToken,
  expiresAt: new Date(s.expiresAt).toISOString(),
});

export const authRoutes = new Hono<AppEnv>()
  .post('/v1/login', async (c) => {
    const { email, password } = await parseBody(c, loginBody);
    const userId = checkLogin(c.get('db'), email, password);
    if (userId === null) throw unauthorized('Wrong email or password.', 'invalid_login');
    return c.json(sessionJson(createSession(c.get('db'), userId)));
  })
  .post('/v1/refresh', async (c) => {
    const { refreshToken } = await parseBody(c, refreshBody);
    return c.json(sessionJson(refreshSession(c.get('db'), refreshToken)));
  });
