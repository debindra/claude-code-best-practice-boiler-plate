// Checks the Claude Code files that can be checked without starting Claude Code.
import { execFileSync, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';

const settings = JSON.parse(readFileSync('.claude/settings.json', 'utf8')) as {
  permissions: { deny: string[] };
  hooks: Record<string, unknown[]>;
};
const hasJq = spawnSync('jq', ['--version']).status === 0;

test('settings.json has the deny rules and the three hooks', () => {
  expect(settings.permissions.deny).toEqual(
    expect.arrayContaining(['Read(./.env)', 'Edit(./src/gen/**)']),
  );
  expect(Object.keys(settings.hooks).sort()).toEqual(['PostToolUse', 'PreToolUse', 'Stop']);
});

test("the formatter hook uses the project's own Prettier", () => {
  // `npx prettier` downloads and runs a copy when dependencies are not installed.
  const hooks = JSON.stringify(settings.hooks.PostToolUse);
  expect(hooks).toContain('node_modules/.bin/prettier');
  expect(hooks).not.toContain('npx');
});

test('migrations are locked by the hook, not by a deny rule', () => {
  // An Edit deny rule applies to every tool that edits files, so it would also stop
  // Claude from adding a new migration file. The hook allows new files.
  expect(settings.permissions.deny.filter((rule) => rule.includes('migrations'))).toEqual([]);
});

test('CLAUDE.md stays short', () => {
  expect(readFileSync('CLAUDE.md', 'utf8').split('\n').length).toBeLessThan(40);
});

describe.skipIf(!hasJq)('the migrations hook', () => {
  const run = (filePath: string) =>
    spawnSync('.claude/hooks/protect-migrations.sh', {
      input: JSON.stringify({ tool_input: { file_path: resolve(filePath) } }),
      env: { ...process.env, CLAUDE_PROJECT_DIR: process.cwd() },
    }).status;

  test('blocks a migration that already exists', () => {
    expect(run('migrations/002_notes.sql')).toBe(2);
  });
  test('allows a new migration file and ordinary source files', () => {
    expect(run('migrations/999_new.sql')).toBe(0);
    expect(run('src/app.ts')).toBe(0);
  });
  test('blocks when it cannot read its input', () => {
    const result = spawnSync('.claude/hooks/protect-migrations.sh', { input: 'not json' });
    expect(result.status).toBe(2);
  });
});

test('the hook script and migrate.sh are executable', () => {
  for (const file of ['.claude/hooks/protect-migrations.sh', 'scripts/claude/migrate.sh']) {
    expect(() => execFileSync('test', ['-x', file])).not.toThrow();
  }
});

test('every JSON example in examples/claude parses', () => {
  const files = readdirSync('examples/claude').filter((f) => f.includes('json'));
  expect(files.length).toBeGreaterThan(4);
  for (const file of files) {
    expect(() => JSON.parse(readFileSync(`examples/claude/${file}`, 'utf8')), file).not.toThrow();
  }
});
