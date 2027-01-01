// Runs each lesson's setup against a copy of the repo, so a lesson cannot silently go out of date.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test as vitestTest } from 'vitest';
// @ts-expect-error plain JavaScript module without types
import { helpers, lessonDir } from '../scripts/lesson.mjs';

// On a lesson branch the setup has already been applied, so there is nothing to check.
const branch = execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8' }).trim();
const test = vitestTest.skipIf(branch.startsWith('lesson-'));

function copyOfRepo(): string {
  const dir = mkdtempSync(join(tmpdir(), 'lesson-'));
  const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], {
    encoding: 'utf8',
  });
  for (const file of files.split('\n').filter(Boolean)) {
    if (!existsSync(file)) continue;
    cpSync(file, join(dir, file), { recursive: true });
  }
  return dir;
}

async function runSetup(n: number): Promise<string> {
  const root = copyOfRepo();
  const setupFile = join(lessonDir(n) as string, 'setup.mjs');
  if (existsSync(setupFile)) {
    const { default: setup } = (await import(pathToFileURL(setupFile).href)) as {
      default: (h: unknown) => void;
    };
    setup(helpers(root));
  }
  return root;
}

test('every lesson from 0 to 6 has a page', () => {
  for (let n = 0; n <= 6; n++) {
    const dir = lessonDir(n) as string | null;
    expect(dir, `lesson ${n}`).not.toBeNull();
    expect(existsSync(join(dir as string, 'README.md')), `${dir}/README.md`).toBe(true);
  }
});

test('lesson 1 takes the lock off src/gen', async () => {
  const root = await runSetup(1);
  expect(readFileSync(join(root, '.claude/settings.json'), 'utf8')).not.toContain('src/gen');
});

test('lesson 2 plants the refresh bug and hides the test for it', async () => {
  const root = await runSetup(2);
  expect(readFileSync(join(root, 'src/auth/refresh.ts'), 'utf8')).toContain(
    'Number(row.expires_at) <= now',
  );
  expect(readFileSync(join(root, 'src/auth/refresh.test.ts'), 'utf8')).not.toContain(
    'has timed out',
  );
});

test('lesson 3 provides a spec when there is none', async () => {
  const root = await runSetup(3);
  expect(existsSync(join(root, 'SPEC.md'))).toBe(true);
});

test('lesson 4 removes the migrations lock', async () => {
  const root = await runSetup(4);
  expect(readFileSync(join(root, '.claude/settings.json'), 'utf8')).not.toContain('PreToolUse');
  expect(existsSync(join(root, '.claude/hooks/protect-migrations.sh'))).toBe(false);
});

test('lesson 6 adds the logger and the file list', async () => {
  const root = await runSetup(6);
  expect(existsSync(join(root, 'src/lib/logger.ts'))).toBe(true);
  expect(readFileSync(join(root, 'files.txt'), 'utf8').trim().split('\n')).toHaveLength(3);
  expect(dirname(join(root, 'files.txt'))).toBe(root);
});
