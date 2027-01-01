import { beforeEach, expect, test } from 'vitest';
import { openDb, type Db } from '../db.js';
import { createSession, findUserIdByToken, SESSION_TTL_MS } from './session.js';
import { createUser } from './users.js';

let db: Db;
let userId: number;
beforeEach(() => {
  db = openDb('sqlite::memory:');
  userId = createUser(db, 'a@example.com', 'pw');
});

test('a session token works until it times out', () => {
  const now = 1_000_000;
  const session = createSession(db, userId, now);
  expect(findUserIdByToken(db, session.token, now + SESSION_TTL_MS - 1)).toBe(userId);
  expect(findUserIdByToken(db, session.token, now + SESSION_TTL_MS)).toBeNull();
});

test('an unknown token is rejected', () => {
  expect(findUserIdByToken(db, 'nope')).toBeNull();
});
