import { beforeEach, expect, test } from 'vitest';
import { openDb, type Db } from '../db.js';
import { refreshSession } from './refresh.js';
import { createSession, findUserIdByToken, REFRESH_TTL_MS, SESSION_TTL_MS } from './session.js';
import { createUser } from './users.js';

let db: Db;
let userId: number;
const now = 1_000_000;
beforeEach(() => {
  db = openDb('sqlite::memory:');
  userId = createUser(db, 'a@example.com', 'pw');
});

test('refresh gives a new session after the old session has timed out', () => {
  const old = createSession(db, userId, now);
  const later = now + SESSION_TTL_MS + 60_000;
  const fresh = refreshSession(db, old.refreshToken, later);
  expect(findUserIdByToken(db, fresh.token, later)).toBe(userId);
});

test('a refresh token stops working after 7 days', () => {
  const old = createSession(db, userId, now);
  expect(() => refreshSession(db, old.refreshToken, now + REFRESH_TTL_MS)).toThrow(/expired/);
});

test('a refresh token can be used once', () => {
  const old = createSession(db, userId, now);
  refreshSession(db, old.refreshToken, now + 1);
  expect(() => refreshSession(db, old.refreshToken, now + 2)).toThrow(/not valid/);
});
