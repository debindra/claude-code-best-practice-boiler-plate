import { serve } from '@hono/node-server';
import { createApp } from './app.js';
import { seedDemoUser } from './auth/users.js';
import { openDb } from './db.js';

const db = openDb();
if (process.env.SEED_DEMO_USER === '1') seedDemoUser(db);

const port = Number(process.env.PORT ?? 3000);
serve({ fetch: createApp(db).fetch, port }, () => {
  console.log(`API listening on http://localhost:${port}`);
});
