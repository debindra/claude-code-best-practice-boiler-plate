import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { parse } from 'yaml';
import { generate } from '../scripts/gen.js';
import { createApp } from '../src/app.js';
import { openDb } from '../src/db.js';

const yamlText = readFileSync('openapi.yaml', 'utf8');

test('every route in the app is listed in openapi.yaml', () => {
  const spec = parse(yamlText) as { paths: Record<string, Record<string, unknown>> };
  const listed = new Set(
    Object.entries(spec.paths).flatMap(([path, methods]) =>
      Object.keys(methods).map((m) => `${m.toUpperCase()} ${path}`),
    ),
  );
  const routes = createApp(openDb('sqlite::memory:'))
    .routes.filter((r) => r.method !== 'ALL')
    .map((r) => `${r.method} ${r.path}`);
  expect(routes.length).toBeGreaterThan(0);
  for (const route of new Set(routes)) expect(listed, `${route} is missing`).toContain(route);
});

test('src/gen/client.ts is up to date (run `pnpm gen` if this fails)', () => {
  expect(readFileSync('src/gen/client.ts', 'utf8')).toBe(generate(yamlText));
});
