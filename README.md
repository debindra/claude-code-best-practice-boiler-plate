# Claude Code best-practice boilerplate

A small TypeScript API, set up so that each practice from the video "7 Claude Code Habits to Stop in 2027 (and What Works Now)" is a real file you can open and try.

- **Learn:** seven short lessons in [`lessons/`](lessons/README.md), one for each part of the video.
- **Reuse:** copy it as the start of your own project. See [`docs/use-as-starter.md`](docs/use-as-starter.md).
- **Teach:** run the lessons with a class. See [`docs/for-teachers.md`](docs/for-teachers.md).

This is an independent project. It is not an official Anthropic repo. It follows the [Claude Code best-practices page](https://code.claude.com/docs/en/best-practices.md) and the other docs pages linked here, as read on 1 January 2027.

**Status:** the app, the lesson tooling and CI pass. Every lock and every opt-in example has been tried inside the real Claude Code program (version 2.1.358) with scripted replies in place of a model. In a real session, `/doctor` reports `CLAUDE.md` as already lean and `/context all` shows it as the only memory file, at about 300 tokens. What has not been run yet: the lessons with a real model, the `/hooks` command, and the test suite on macOS. The full record is in [`docs/verification.md`](docs/verification.md).

**Watch the video:** [7 Claude Code Habits to Stop in 2027 (and What Works Now)](https://youtu.be/8QEYtZWcr1I), on the Not Magic Just Logic channel.

## Quick start

You need Node 22.13 or newer, pnpm, Git, `jq` and Claude Code 2.1.295 or newer. macOS and Linux are supported.

```bash
pnpm install
pnpm doctor:setup   # checks your machine and creates .env
pnpm check          # typecheck, lint and tests
claude              # start Claude Code here, and trust the folder
```

Then open [`lessons/00-setup`](lessons/00-setup/README.md).

## The idea in one line

A line in `CLAUDE.md` is a sign: Claude reads it and decides. A hook or a deny rule is a lock: Claude Code enforces it. Lock only the rules that can never bend.

## Map of the Claude Code files

### On by default

| File                                  | What it does                                                                               | Video |
| ------------------------------------- | ------------------------------------------------------------------------------------------ | ----- |
| `CLAUDE.md`                           | 18 lines: commands, conventions Claude would get wrong, gotchas. No folder tour            | 1:53  |
| `.claude/rules/api.md`                | Rules that load only when Claude works in `src/api/`                                       | 1:53  |
| `.claude/settings.json`, `deny`       | Locks: Claude cannot read `.env` or `secrets/`, and cannot edit `src/gen/`                 | 0:44  |
| `.claude/settings.json`, `ask`        | Claude asks before `git push`                                                              | 5:35  |
| `.claude/settings.json`, PostToolUse  | Runs Prettier on every file Claude edits                                                   | 5:35  |
| `.claude/settings.json`, PreToolUse   | Blocks changes to an existing migration. If the hook itself fails, the edit is blocked too | 5:35  |
| `.claude/hooks/protect-migrations.sh` | The script behind that hook. A new migration file is allowed                               | 5:35  |
| `.claude/settings.json`, Stop         | Claude cannot finish while `pnpm tsc --noEmit` fails                                       | 3:57  |
| `.claude/skills/release/SKILL.md`     | The `/release` steps. Only you can start it                                                | 1:53  |
| `.claude/agents/reviewer.md`          | A reviewer that can read and search but cannot edit                                        | 7:00  |
| `.worktreeinclude`                    | Copies `.env` into new worktrees                                                           | 8:45  |

### Opt-in

| Where                                           | What is there                                                                                         |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [`examples/claude/`](examples/claude/README.md) | Sandbox, a stricter Stop hook, auto mode rules, personal settings, managed settings, MCP, `AGENTS.md` |
| [`scripts/claude/`](scripts/claude/README.md)   | `migrate.sh` for unattended runs, and `/loop`, `/schedule` and `/batch` examples                      |
| [`docs/tips.md`](docs/tips.md)                  | More tips, each with a link to the docs page it comes from                                            |

## What is in the app

| Path                | What it is                                                                   |
| ------------------- | ---------------------------------------------------------------------------- |
| `src/api/`          | The routes: health, login, refresh and notes                                 |
| `src/api/schemas/`  | zod schemas for every request body                                           |
| `src/auth/`         | Session tokens that time out, and token refresh                              |
| `src/middleware/`   | Request logging, error handling and the sign-in check                        |
| `src/lib/errors.ts` | Error helpers. New code uses these                                           |
| `src/legacy/`       | One old route that is still live. Do not copy its style                      |
| `src/gen/`          | Generated by `pnpm gen` from `openapi.yaml`. Never edit by hand              |
| `migrations/`       | SQL files, run once each in name order. Never edit one after it is committed |
| `tests/`            | Integration tests. Unit tests sit next to the code as `*.test.ts`            |

The rate limiter from the video is not built on `main`. Building it with Claude Code is the main exercise (lessons 2 and 3). One finished answer is on the [`solution`](../../tree/solution) branch.

## Commands

| Command                                | Does                                   |
| -------------------------------------- | -------------------------------------- |
| `pnpm check`                           | Typecheck, lint and tests in one go    |
| `pnpm test`                            | All tests                              |
| `pnpm vitest run path/to/file.test.ts` | One test file                          |
| `pnpm tsc --noEmit`                    | Typecheck                              |
| `pnpm lint`                            | ESLint and a Prettier check            |
| `pnpm format`                          | Formats every file with Prettier       |
| `pnpm gen`                             | Rebuilds `src/gen/`                    |
| `pnpm dev`                             | Runs the API on http://localhost:3000  |
| `pnpm doctor:setup`                    | Checks your machine and creates `.env` |
| `pnpm lesson:start N`                  | Starts lesson N on its own branch      |
| `pnpm lesson:reset`                    | Goes back to `main`                    |

The demo sign-in for the running app is `demo@example.com` with the password `demo-password`. It exists only when `SEED_DEMO_USER=1` is set in `.env`.

## More docs

| File                                                     | What it covers                                      |
| -------------------------------------------------------- | --------------------------------------------------- |
| [`docs/video-map.md`](docs/video-map.md)                 | Each video chapter next to its files and lesson     |
| [`docs/use-as-starter.md`](docs/use-as-starter.md)       | What to delete, keep and rewrite for a real project |
| [`docs/for-teachers.md`](docs/for-teachers.md)           | Running the lessons with a class                    |
| [`docs/branch-protection.md`](docs/branch-protection.md) | Protecting `main` before any unattended run         |
| [`docs/verification.md`](docs/verification.md)           | What was checked, how, and what is still to check   |
| [`docs/boilerplate-spec.md`](docs/boilerplate-spec.md)   | The plan this repo was built from                   |

## Licence

MIT. See [`LICENSE`](LICENSE).
