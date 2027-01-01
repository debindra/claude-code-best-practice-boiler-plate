import { beforeEach, expect, test } from 'vitest';
import { createApp } from '../app.js';
import { createSession } from '../auth/session.js';
import { createUser } from '../auth/users.js';
import { openDb, type Db } from '../db.js';

const LIMIT = 3;
const WINDOW_MS = 60_000;
let db: Db;
let app: ReturnType<typeof createApp>;
let time: number;

// The sign-in check uses the real clock, so the limiter's clock starts at the real time
// and the tests move it forward from there.
const tokenFor = (email: string) => createSession(db, createUser(db, email, 'pw'), time).token;
const get = (path: string, token?: string) =>
  app.request(path, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined);

beforeEach(() => {
  db = openDb('sqlite::memory:');
  time = Date.now();
  app = createApp(db, { rateLimit: { limit: LIMIT, windowMs: WINDOW_MS, now: () => time } });
});

test('requests under the limit pass, and the one after the limit gets 429', async () => {
  const token = tokenFor('a@example.com');
  for (let i = 0; i < LIMIT; i++) expect((await get('/v1/notes', token)).status).toBe(200);
  expect((await get('/v1/notes', token)).status).toBe(429);
});

test('the 429 has a Retry-After header in whole seconds and the standard error body', async () => {
  const token = tokenFor('a@example.com');
  for (let i = 0; i < LIMIT; i++) await get('/v1/notes', token);
  time += 15_500;
  const res = await get('/v1/notes', token);
  expect(res.status).toBe(429);
  expect(res.headers.get('Retry-After')).toBe('45');
  expect(await res.json()).toEqual({
    error: { code: 'rate_limited', message: 'Too many requests. Try again shortly.' },
  });
});

test('requests pass again after the window ends', async () => {
  const token = tokenFor('a@example.com');
  for (let i = 0; i <= LIMIT; i++) await get('/v1/notes', token);
  expect((await get('/v1/notes', token)).status).toBe(429);
  time += WINDOW_MS;
  expect((await get('/v1/notes', token)).status).toBe(200);
});

test('two users do not use up each other’s limit', async () => {
  const first = tokenFor('a@example.com');
  const second = tokenFor('b@example.com');
  for (let i = 0; i <= LIMIT; i++) await get('/v1/notes', first);
  expect((await get('/v1/notes', first)).status).toBe(429);
  expect((await get('/v1/notes', second)).status).toBe(200);
});

test('health is never limited', async () => {
  for (let i = 0; i < LIMIT * 3; i++) expect((await get('/health')).status).toBe(200);
});

test('a bad token is counted with the anonymous requests', async () => {
  for (let i = 0; i < LIMIT; i++) expect((await get('/v1/notes', 'not-a-token')).status).toBe(401);
  expect((await get('/v1/notes', 'not-a-token')).status).toBe(429);
  expect((await get('/v1/notes')).status).toBe(429);
});
