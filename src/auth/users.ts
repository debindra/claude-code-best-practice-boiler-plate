import type { Db } from '../db.js';
import { hashPassword, verifyPassword } from './password.js';

export function createUser(db: Db, email: string, password: string): number {
  const result = db
    .prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)')
    .run(email, hashPassword(password));
  return Number(result.lastInsertRowid);
}

/** Returns the user id when the email and password match, otherwise null. */
export function checkLogin(db: Db, email: string, password: string): number | null {
  const row = db.prepare('SELECT id, password_hash FROM users WHERE email = ?').get(email);
  if (!row || !verifyPassword(password, String(row.password_hash))) return null;
  return Number(row.id);
}

export function seedDemoUser(db: Db): void {
  const exists = db.prepare('SELECT 1 FROM users WHERE email = ?').get('demo@example.com');
  if (!exists) createUser(db, 'demo@example.com', 'demo-password');
}
