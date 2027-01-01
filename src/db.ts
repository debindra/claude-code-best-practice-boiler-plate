import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { DatabaseSync } from 'node:sqlite';

// node:sqlite is built into Node, so there is nothing to install or compile.
// It is loaded with require because some test tools do not resolve it as an import yet.
const sqlite = createRequire(import.meta.url)('node:sqlite') as typeof import('node:sqlite');

export type Db = DatabaseSync;

const MIGRATIONS_DIR = fileURLToPath(new URL('../migrations', import.meta.url));

/** Opens the database named by a URL such as `sqlite:./data/app.db` or `sqlite::memory:`. */
export function openDb(url: string = process.env.DATABASE_URL ?? 'sqlite::memory:'): Db {
  const path = url.replace(/^sqlite:/, '');
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new sqlite.DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON');
  migrate(db);
  return db;
}

/** Runs each SQL file in migrations/ once, in name order. */
export function migrate(db: Db, dir: string = MIGRATIONS_DIR): void {
  db.exec('CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY)');
  const done = new Set(
    db
      .prepare('SELECT name FROM _migrations')
      .all()
      .map((row) => String(row.name)),
  );
  for (const name of readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()) {
    if (done.has(name)) continue;
    db.exec(readFileSync(`${dir}/${name}`, 'utf8'));
    db.prepare('INSERT INTO _migrations (name) VALUES (?)').run(name);
  }
}
