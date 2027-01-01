import { expect, test } from 'vitest';
import { hashPassword, verifyPassword } from './password.js';

test('a password matches its own hash and nothing else', () => {
  const stored = hashPassword('correct horse');
  expect(verifyPassword('correct horse', stored)).toBe(true);
  expect(verifyPassword('wrong horse', stored)).toBe(false);
  expect(verifyPassword('correct horse', 'not-a-hash')).toBe(false);
});
