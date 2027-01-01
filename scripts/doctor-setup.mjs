// Checks that this machine has what the project needs. Run it with `pnpm doctor:setup`.
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync } from 'node:fs';

const run = (cmd) => {
  try {
    return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return null;
  }
};

let missing = 0;
const report = (ok, name, detail, fix) => {
  console.log(`${ok ? 'ok     ' : 'MISSING'}  ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) {
    missing += 1;
    console.log(`         fix: ${fix}`);
  }
};

const [major, minor] = process.versions.node.split('.').map(Number);
report(
  major > 22 || (major === 22 && minor >= 13),
  'Node 22.13 or newer',
  `found ${process.versions.node}`,
  'install Node 22 from https://nodejs.org or run `nvm install`',
);
report(run('pnpm --version') !== null, 'pnpm', run('pnpm --version'), 'run `npm install -g pnpm`');
report(run('git --version') !== null, 'Git', null, 'install Git from https://git-scm.com');
report(
  run('jq --version') !== null,
  'jq',
  run('jq --version'),
  'macOS: `brew install jq`. Linux: `sudo apt install jq`. The formatter hook needs it.',
);
report(
  run('claude --version') !== null,
  'Claude Code',
  run('claude --version'),
  'see https://code.claude.com/docs for install steps, then run `claude` once to sign in',
);
const claudeVersion = (run('claude --version') ?? '').match(/(\d+)\.(\d+)\.(\d+)/);
if (claudeVersion) {
  const [a, b, c] = claudeVersion.slice(1).map(Number);
  if (a < 2 || (a === 2 && (b < 1 || (b === 1 && c < 295)))) {
    console.log('note     Claude Code is older than 2.1.295. Run `claude update`.');
    console.log(
      '         The migrations hook uses `onFailure: "block"`, which needs 2.1.295 or newer.',
    );
  }
}
report(existsSync('node_modules'), 'Dependencies installed', null, 'run `pnpm install`');

if (!existsSync('.env')) {
  copyFileSync('.env.example', '.env');
  console.log('created  .env  (copied from .env.example, so the integration tests will run)');
} else {
  console.log('ok       .env');
}

console.log(
  missing ? `\n${missing} thing(s) to fix, then run this again.` : '\nAll set. Next: `pnpm check`.',
);
process.exit(missing ? 1 : 0);
