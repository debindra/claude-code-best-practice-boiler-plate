// Lesson tooling.
//   pnpm lesson:start 2                 start lesson 2 on a new branch called lesson-2
//   pnpm lesson:start 3 --from lesson-2 start lesson 3 from your lesson 2 work
//   pnpm lesson:start 5 --from solution start lesson 5 from the finished rate limiter
//   pnpm lesson:reset                   go back to main (add --discard to drop unsaved changes)
// A lesson never changes main. Its setup, such as a planted bug, lives only on the lesson branch.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

// The project's own Prettier. Never `npx prettier`, which downloads a copy when this one is missing.
const PRETTIER = join('node_modules', '.bin', 'prettier');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const fail = (message) => {
  console.error(message);
  process.exit(1);
};

/** The helpers a lesson's setup.mjs gets. Every edit checks that the text it replaces is there. */
export function helpers(root) {
  const at = (path) => join(root, path);
  return {
    exists: (path) => existsSync(at(path)),
    read: (path) => readFileSync(at(path), 'utf8'),
    write(path, text) {
      mkdirSync(dirname(at(path)), { recursive: true });
      writeFileSync(at(path), text);
    },
    remove: (path) => rmSync(at(path), { force: true }),
    edit(path, from, to) {
      const text = readFileSync(at(path), 'utf8');
      if (text.split(from).length !== 2) {
        throw new Error(
          `Lesson setup is out of date: expected to find this once in ${path}:\n${from}`,
        );
      }
      writeFileSync(
        at(path),
        text.replace(from, () => to),
      );
    },
    json(path, change) {
      const data = JSON.parse(readFileSync(at(path), 'utf8'));
      change(data);
      writeFileSync(at(path), `${JSON.stringify(data, null, 2)}\n`);
    },
  };
}

export function lessonDir(n, root = '.') {
  const prefix = String(n).padStart(2, '0');
  const name = readdirSync(join(root, 'lessons')).find((d) => d.startsWith(`${prefix}-`));
  return name ? join('lessons', name) : null;
}

/** Finds the branch to start from: a local branch, then one already fetched, then one on GitHub. */
function startPoint(from) {
  const found = (ref) => {
    try {
      execFileSync('git', ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]);
      return true;
    } catch {
      return false;
    }
  };
  const name = from.replace(/^origin\//, '');
  if (found(from)) return from;
  if (found(`origin/${name}`)) return `origin/${name}`;
  try {
    execFileSync(
      'git',
      ['fetch', '--quiet', 'origin', `+refs/heads/${name}:refs/remotes/origin/${name}`],
      {
        stdio: 'ignore',
      },
    );
  } catch {
    // Reported below.
  }
  if (found(`origin/${name}`)) return `origin/${name}`;
  return fail(
    `Cannot find a branch called ${name}, here or on GitHub. Run \`git branch -a\` to see the branches you have.`,
  );
}

async function start(n, from) {
  const dir = lessonDir(n);
  if (!dir) fail(`There is no lesson ${n}. Lessons run from 0 to 6.`);
  if (!existsSync(PRETTIER))
    fail('Dependencies are not installed. Run `pnpm install`, then try again.');
  if (git('status', '--porcelain')) {
    fail(
      'You have unsaved changes. Commit them, or run `pnpm lesson:reset --discard`, then try again.',
    );
  }
  const branch = `lesson-${n}`;
  if (git('branch', '--list', branch)) {
    fail(
      `The branch ${branch} already exists. Continue there with \`git switch ${branch}\`, or delete it with \`git branch -D ${branch}\`.`,
    );
  }
  git('switch', '-c', branch, startPoint(from));
  const setupFile = join(dir, 'setup.mjs');
  if (existsSync(setupFile)) {
    const { default: setup } = await import(pathToFileURL(setupFile).href);
    setup(helpers('.'));
    if (git('status', '--porcelain')) {
      git('add', '-A');
      // Keep the changed files in the project's code style, so `pnpm check` still passes.
      const changed = git('diff', '--cached', '--name-only', '--diff-filter=AM')
        .split('\n')
        .filter(Boolean);
      if (changed.length) {
        execFileSync(PRETTIER, [
          '--write',
          '--ignore-unknown',
          '--log-level',
          'silent',
          ...changed,
        ]);
        git('add', '-A');
      }
      git(
        '-c',
        'user.name=Lesson setup',
        '-c',
        'user.email=lesson@example.com',
        'commit',
        '-q',
        '-m',
        `Set up lesson ${n}`,
      );
    }
  }
  console.log(`You are on the branch ${branch}. Now open ${dir}/README.md and follow the steps.`);
}

function reset(discard) {
  const current = git('branch', '--show-current');
  if (git('status', '--porcelain')) {
    if (!discard) {
      fail(
        'You have unsaved changes. Commit them to keep them, or run `pnpm lesson:reset --discard` to drop them.',
      );
    }
    git('reset', '-q', '--hard');
    git('clean', '-fdq');
  }
  if (current !== 'main') git('switch', '-q', 'main');
  console.log('You are back on main.');
  if (current.startsWith('lesson-')) {
    console.log(
      `Your work is still on the branch ${current}. To delete it: git branch -D ${current}`,
    );
  }
}

if (process.argv[1]?.endsWith('lesson.mjs')) {
  const [command, ...rest] = process.argv.slice(2);
  if (command === 'start') {
    const n = Number(rest[0]);
    const fromIndex = rest.indexOf('--from');
    if (!Number.isInteger(n)) fail('Say which lesson: pnpm lesson:start 2');
    await start(n, fromIndex >= 0 ? rest[fromIndex + 1] : 'main');
  } else if (command === 'reset') {
    reset(rest.includes('--discard'));
  } else {
    fail('Use: pnpm lesson:start <number> [--from <branch>]   or   pnpm lesson:reset [--discard]');
  }
}
