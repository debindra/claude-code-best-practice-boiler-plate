// Integration tests. They run against the database named by DATABASE_URL,
// so they are skipped until you copy .env.example to .env.
import { beforeAll, describe, expect, test } from 'vitest';
import { createApp } from '../../src/app.js';
import { createUser } from '../../src/auth/users.js';
import { openDb } from '../../src/db.js';

const email = `it-${Date.now()}@example.com`;
const json = (body: unknown, token?: string) => ({
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  body: JSON.stringify(body),
});

describe.skipIf(!process.env.DATABASE_URL)('the API, end to end', () => {
  let app: ReturnType<typeof createApp>;
  let token: string;

  beforeAll(async () => {
    const db = openDb();
    createUser(db, email, 'secret-pw');
    app = createApp(db);
    const res = await app.request('/v1/login', json({ email, password: 'secret-pw' }));
    token = ((await res.json()) as { token: string }).token;
  });

  test('health needs no sign-in', async () => {
    const res = await app.request('/health');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok' });
  });

  test('a wrong password gets the standard error shape', async () => {
    const res = await app.request('/v1/login', json({ email, password: 'wrong' }));
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({
      error: { code: 'invalid_login', message: 'Wrong email or password.' },
    });
  });

  test('notes need a sign-in', async () => {
    expect((await app.request('/v1/notes')).status).toBe(401);
  });

  test('a signed-in user can create and list notes', async () => {
    const created = await app.request('/v1/notes', json({ title: 'First note' }, token));
    expect(created.status).toBe(201);
    const list = await app.request('/v1/notes', { headers: { Authorization: `Bearer ${token}` } });
    const body = (await list.json()) as { notes: { title: string }[] };
    expect(body.notes.map((n) => n.title)).toContain('First note');
  });

  test('a note without a title is refused with a 400', async () => {
    const res = await app.request('/v1/notes', json({ title: '' }, token));
    expect(res.status).toBe(400);
    expect(((await res.json()) as { error: { code: string } }).error.code).toBe('invalid_body');
  });

  test('the legacy route still answers', async () => {
    const res = await app.request('/notes', { headers: { Authorization: `Bearer ${token}` } });
    expect(res.status).toBe(200);
    expect(Array.isArray(await res.json())).toBe(true);
  });
});
