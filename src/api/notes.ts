import { Hono } from 'hono';
import { requireAuth } from '../middleware/requireAuth.js';
import type { AppEnv } from '../types.js';
import { parseBody } from './parseBody.js';
import { createNoteBody } from './schemas/notes.js';

export const notesRoutes = new Hono<AppEnv>()
  .use('/v1/notes', requireAuth)
  .get('/v1/notes', (c) => {
    const rows = c
      .get('db')
      .prepare('SELECT id, title, body, created_at FROM notes WHERE user_id = ? ORDER BY id')
      .all(c.get('userId'));
    return c.json({
      notes: rows.map((r) => ({
        id: Number(r.id),
        title: String(r.title),
        body: String(r.body),
        createdAt: new Date(Number(r.created_at)).toISOString(),
      })),
    });
  })
  .post('/v1/notes', async (c) => {
    const { title, body } = await parseBody(c, createNoteBody);
    const now = Date.now();
    const result = c
      .get('db')
      .prepare('INSERT INTO notes (user_id, title, body, created_at) VALUES (?, ?, ?, ?)')
      .run(c.get('userId'), title, body, now);
    return c.json(
      {
        id: Number(result.lastInsertRowid),
        title,
        body,
        createdAt: new Date(now).toISOString(),
      },
      201,
    );
  });
