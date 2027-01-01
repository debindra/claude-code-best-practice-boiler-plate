import type { Db } from '../db.js';
import { unauthorized } from '../lib/errors.js';
import { createSession, type Session } from './session.js';

/**
 * Swaps a refresh token for a new session.
 * This must keep working after the session itself has timed out. That is the whole point of it.
 */
export function refreshSession(db: Db, refreshToken: string, now: number = Date.now()): Session {
  const row = db
    .prepare('SELECT user_id, refresh_expires_at FROM sessions WHERE refresh_token = ?')
    .get(refreshToken);
  if (!row) throw unauthorized('That refresh token is not valid.', 'invalid_refresh_token');
  if (Number(row.refresh_expires_at) <= now) {
    throw unauthorized('That refresh token has expired. Sign in again.', 'refresh_expired');
  }
  // A refresh token can be used once.
  db.prepare('DELETE FROM sessions WHERE refresh_token = ?').run(refreshToken);
  return createSession(db, Number(row.user_id), now);
}
