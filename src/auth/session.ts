import { randomBytes } from 'node:crypto';
import type { Db } from '../db.js';

/** A session token works for 15 minutes. */
export const SESSION_TTL_MS = 15 * 60 * 1000;
/** A refresh token works for 7 days, so people stay signed in after a session times out. */
export const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface Session {
  token: string;
  refreshToken: string;
  userId: number;
  expiresAt: number;
  refreshExpiresAt: number;
}

export function createSession(db: Db, userId: number, now: number = Date.now()): Session {
  const session: Session = {
    token: randomBytes(24).toString('hex'),
    refreshToken: randomBytes(24).toString('hex'),
    userId,
    expiresAt: now + SESSION_TTL_MS,
    refreshExpiresAt: now + REFRESH_TTL_MS,
  };
  db.prepare(
    'INSERT INTO sessions (token, refresh_token, user_id, expires_at, refresh_expires_at) VALUES (?, ?, ?, ?, ?)',
  ).run(session.token, session.refreshToken, userId, session.expiresAt, session.refreshExpiresAt);
  return session;
}

/** Returns the user id for a session token, or null when it is unknown or has timed out. */
export function findUserIdByToken(db: Db, token: string, now: number = Date.now()): number | null {
  const row = db.prepare('SELECT user_id, expires_at FROM sessions WHERE token = ?').get(token);
  if (!row || Number(row.expires_at) <= now) return null;
  return Number(row.user_id);
}
