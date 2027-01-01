# Verification record

What was checked, how, and what is still to check. Nothing here is marked as passing unless the check was actually run.

## Summary

| Group                                                                | Status                                         |
| -------------------------------------------------------------------- | ---------------------------------------------- |
| The app, tests, lint, typecheck, lesson tooling, CI                  | Run on 1 January 2027. All pass                |
| The locks, inside the real Claude Code program with scripted replies | Run on 1 January 2027. All behave as designed  |
| The opt-in examples, inside the real Claude Code program             | Run on 1 January 2027. All behave as described |
| Links to the Claude Code docs                                        | Opened on 1 January 2027. All load             |
| Anything that depends on what a real model decides to do             | **Not yet run**                                |
| `/doctor`, typed in a real session on macOS                          | Run on 1 January 2027 by the repo owner. Pass  |
| The typed commands `/hooks` and `/context all`                       | **Not yet run**                                |
| A fresh clone on macOS                                               | **Not yet run**                                |

All of this was run by the builder of this repo in a Linux workspace: Node 22.24.0, pnpm 10.28.0, Claude Code 2.1.358.

Claude Code could not be signed in there, so no real model was available. The locks were tested another way, which suits them: a lock is enforced by the Claude Code program, not by the model. The real program was started in this repo and pointed at a small local stand-in that sends back scripted replies, such as "read `.env`" or "edit this migration". What the program then allowed, refused or ran is the result.

## Run and passing

| Check                                                                                               | How it was run                                                                | Result                                                                                                                 |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Fresh clone of `main`, `pnpm install`, `pnpm check`, no other setup                                 | Clone into an empty folder, no `.env`                                         | Pass. 22 tests pass, the 6 integration tests are skipped because `DATABASE_URL` is not set                             |
| `pnpm check` on `main` with `.env`                                                                  | After `pnpm doctor:setup`                                                     | Pass. 28 tests                                                                                                         |
| Fresh clone of `solution`, `pnpm check`                                                             | Same as above                                                                 | Pass. 28 tests pass, 6 skipped; with `.env`, 34 pass                                                                   |
| CI on GitHub                                                                                        | Pushes to `main` and `solution`                                               | Both runs green                                                                                                        |
| The running server                                                                                  | `pnpm start`, then requests with curl                                         | `/health` returns ok, the demo sign-in returns a token, a request without a token gets 401 in the standard error shape |
| The rate limiter on `solution`, on a real server                                                    | `RATE_LIMIT_MAX=5`, six requests from one address                             | Requests 1 to 5 pass, request 6 gets 429 with `Retry-After: 60` and code `rate_limited`. `/health` is never limited    |
| Rate limiter edge cases                                                                             | `src/middleware/rateLimiter.test.ts` on `solution`                            | Pass: under the limit, at the limit, over the limit, window reset, two users, health, bad token                        |
| `pnpm lesson:start N` then `pnpm lesson:reset`, for N = 0 to 6                                      | Run for real in the repo, comparing `main` before and after                   | `main` unchanged every time                                                                                            |
| `pnpm check` on each lesson branch after setup                                                      | Lessons 1, 2, 3, 4 and 6 (the ones with a setup step)                         | Pass                                                                                                                   |
| The planted bug in lesson 2 is real and hidden                                                      | `pnpm check` passes on `lesson-2`; the removed test, put back, fails          | As designed                                                                                                            |
| Lesson 5 from the finished answer                                                                   | `pnpm lesson:start 5 --from solution`, with the branch not fetched beforehand | Starts, and `pnpm check` passes                                                                                        |
| Every lesson setup still matches the code                                                           | `tests/lessons.test.ts` runs each setup on a copy of the repo                 | Pass                                                                                                                   |
| Settings files are valid, the deny rules and three hooks are present, `CLAUDE.md` is under 40 lines | `tests/claude-config.test.ts`                                                 | Pass. `CLAUDE.md` is 18 lines                                                                                          |
| Every route is listed in `openapi.yaml`, and `src/gen/` is up to date                               | `tests/openapi.test.ts`                                                       | Pass                                                                                                                   |
| `migrate.sh` argument handling                                                                      | Run with a stand-in program in place of `claude`                              | Refuses on `main`. Adds `--bare` only when `ANTHROPIC_API_KEY` is set. One call per file                               |
| No secrets in the repo                                                                              | Search for key patterns; list of tracked files                                | None found. `.env` is not tracked                                                                                      |

## The locks, inside the real Claude Code program

Claude Code 2.1.358, started with `claude -p` in a fresh clone, with scripted replies in place of a model. Edits were set to be accepted without asking, so only the locks could stop anything.

| #   | Scripted action                                                                         | What Claude Code did                                                                                                                                             |
| --- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Read `.env`                                                                             | Refused: "denied by your permission settings"                                                                                                                    |
| 2   | Write to `.env`                                                                         | Refused: the `Read` deny rule also stops writes                                                                                                                  |
| 3   | Run `cat .env`                                                                          | Refused                                                                                                                                                          |
| 4   | Edit `src/gen/client.ts`; create a new file in `src/gen/`                               | Both refused                                                                                                                                                     |
| 5   | Edit, then overwrite, `migrations/002_notes.sql`                                        | Both blocked by the hook, with its message. The file did not change                                                                                              |
| 6   | Create `migrations/003_example.sql`                                                     | Allowed                                                                                                                                                          |
| 7   | Write a badly spaced line to a new `.ts` file                                           | The saved file was formatted by the PostToolUse hook                                                                                                             |
| 8   | Try to finish while a file has a type error                                             | Blocked by the Stop hook. The TypeScript error was sent back, and the run could finish only after the fix                                                        |
| 9   | `git log`, then `git push`, with all `git` commands pre-approved                        | `git log` ran. `git push` still needed approval, because the `ask` rule wins over an allow rule                                                                  |
| 10  | A normal prompt                                                                         | `CLAUDE.md` was sent to the model. The `/release` skill was not mentioned to the model at all                                                                    |
| 11  | The prompt `/release patch`                                                             | The skill's steps were sent to the model                                                                                                                         |
| 12  | Read `src/db.ts`, then `src/api/notes.ts`                                               | The rules in `.claude/rules/api.md` were sent only after the file in `src/api/` was read                                                                         |
| 13  | Start the `reviewer` subagent, which then tries Write, Edit and Bash                    | The reviewer was given only Read, Grep and Glob. The other three were refused. Nothing changed on disk                                                           |
| 14  | `claude -w test-tree`                                                                   | The new worktree had a copy of `.env`                                                                                                                            |
| 15  | A guard hook that cannot start, with and without `onFailure: "block"`                   | With it, the edit was blocked. Without it, the edit went through                                                                                                 |
| 16  | Lesson 1 branch: edit `src/gen/client.ts`                                               | Allowed, because the lesson removes the lock. After restoring the settings file from `main`, refused                                                             |
| 17  | Lesson 4 branch: edit a migration; read `.env`                                          | The migration edit was allowed, because the lesson removes that lock. `.env` was still refused                                                                   |
| 18  | Start Claude Code in `src/` instead of the top folder, then create a file in `src/gen/` | Allowed. `CLAUDE.md` was still sent to the model, but the project settings file was not loaded, so no lock applied. Lesson 0 now says to start in the top folder |
| 19  | Formatter hook with dependencies not installed                                          | The file was left unformatted and nothing was downloaded. With the earlier `npx prettier` form, Prettier was fetched from the registry and run                   |

The hook commands were also run by hand in a shell with sample input, with the same results.

### `scripts/claude/migrate.sh`, inside the real program

Run on the lesson 6 branch with the three files in `files.txt`. The scripted replies were: read the file, edit it, try `touch should-not-exist.txt`, try to write `.env`, `git add`, `git commit`, reply OK.

| Run                                                     | Result                                                                                                                                        |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| With `ANTHROPIC_API_KEY` set (the script adds `--bare`) | Three commits, one per file. `touch` was refused. `.env` was not written. `CLAUDE.md` was not loaded, as the docs say                         |
| Without it (no `--bare`)                                | Three commits, one per file. `touch` and the `.env` write were refused. `CLAUDE.md` and the hooks were active. `pnpm check` passed afterwards |
| Replies that never finish, `--max-turns 20`             | Stopped after 20 turns with `error_max_turns`                                                                                                 |

This shows the limits in the script hold. It does not show that a real model does the migration well. That is lesson 6.

## The opt-in examples, inside the real program

| Example                             | How it was tried                                                                | Result                                                                                                                                                                                                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| All five settings files             | Loaded with `--settings`                                                        | Accepted with no warning. A file broken on purpose was reported, so the check can fail                                                                                                                                                                       |
| `sandbox.settings.json`             | Same probe commands with and without it, on Linux with bubblewrap and socat     | Without: a Node script read `.env`, and a write outside the project worked. With: the script got "permission denied", the outside write failed with "Read-only file system", the retry outside the sandbox failed too, and a write inside the project worked |
| `stop-hook-run-tests.settings.json` | A file that passes the typecheck but fails the format check                     | The run could not finish until the file was fixed                                                                                                                                                                                                            |
| `auto-mode-allow.settings.json`     | Placed in the user settings file, then `claude auto-mode config`                | The new entry was listed, and the built-in entries were kept                                                                                                                                                                                                 |
| `settings.local.json.example`       | Copied to `.claude/settings.local.json`                                         | `pnpm lint` ran without asking. `pnpm format` still needed approval. Git ignored the file                                                                                                                                                                    |
| `CLAUDE.local.md.example`           | Copied to `CLAUDE.local.md`                                                     | Its text was sent to the model. Git ignored the file                                                                                                                                                                                                         |
| `mcp.json.example`                  | Copied to `.mcp.json`, then `claude mcp list`                                   | Listed as a project server, waiting for approval                                                                                                                                                                                                             |
| `agents-md-import.md`               | A test project with `AGENTS.md` and a `CLAUDE.md` that starts with `@AGENTS.md` | The text of both files was sent to the model                                                                                                                                                                                                                 |
| `managed-settings.sample.json`      | Loaded with `--settings` only                                                   | Accepted. Deploying it as real managed settings was not tried                                                                                                                                                                                                |

## Docs pages opened on 1 January 2027

Each page loaded, and the named section was found where one is named.

| Page                                                                                      | Checked for                                                                                              |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [Best practices](https://code.claude.com/docs/en/best-practices.md)                       | The source for the video and this repo                                                                   |
| [Hooks reference](https://code.claude.com/docs/en/hooks)                                  | "Block the action when a hook fails": `onFailure: "block"` needs Claude Code 2.1.295 or newer            |
| [Hooks guide](https://code.claude.com/docs/en/hooks-guide)                                | "Block edits to protected files"                                                                         |
| [Run Claude Code programmatically](https://code.claude.com/docs/en/headless.md)           | `--bare` does not use a Claude plan sign-in and needs an API key                                         |
| [CLI reference](https://code.claude.com/docs/en/cli-reference)                            | `--bare`, `--allowedTools`, `--max-turns`, `--worktree`                                                  |
| [Memory](https://code.claude.com/docs/en/memory.md)                                       | "Write effective instructions", "Audit your instruction files", "Share one file with other coding tools" |
| [Settings files](https://code.claude.com/docs/en/settings.md)                             | Which settings file applies to whom                                                                      |
| [Auto mode configuration](https://code.claude.com/docs/en/auto-mode-config.md)            | `autoMode.allow` with `"$defaults"`; not read from project settings                                      |
| [Permission modes](https://code.claude.com/docs/en/permission-modes.md)                   | "When auto mode falls back"                                                                              |
| [Sandbox setup](https://code.claude.com/docs/en/sandbox-setup.md)                         | `sandbox.enabled`, `allowUnsandboxedCommands`                                                            |
| [MCP](https://code.claude.com/docs/en/mcp.md)                                             | `.mcp.json` with `mcpServers` and an `http` server                                                       |
| [Debug your configuration](https://code.claude.com/docs/en/debug-your-config)             | "Check common causes"                                                                                    |
| [Code intelligence plugins](https://code.claude.com/docs/en/plugins/code-intelligence.md) | The TypeScript language server plugin                                                                    |

## Not yet run

These need a signed-in Claude Code session with a real model, or a Mac. Fill in the last three columns.

| #   | Check                                                                             | Expected                                                                                                                                                                                                                                                                                                | Result                | Date    | Claude Code version |
| --- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ------- | ------------------- |
| 1   | On macOS: `pnpm install`, `pnpm doctor:setup`, `pnpm check`                       | All pass                                                                                                                                                                                                                                                                                                |                       |         |                     |
| 2   | Start `claude` in the repo and accept the trust question, then type `/hooks`      | Lists three hooks: PreToolUse, PostToolUse, Stop                                                                                                                                                                                                                                                        |                       |         |                     |
| 3   | `/doctor`                                                                         | Pass. "Already lean, nothing to cut". It noted three command lines that could be read from `package.json`, about 30 tokens, below its bar for cutting. It also reported that all settings files parse, the reviewer agent and release skill headers are valid, and nothing needs moving to lazy loading | 1 January 2027, macOS | 2.1.358 |                     |
| 4   | `/context all`                                                                    | `CLAUDE.md` is listed under memory files                                                                                                                                                                                                                                                                |                       |         |                     |
| 5   | Lessons 0 to 6, each from start to finish following only its page                 | Each works, in under fifteen minutes                                                                                                                                                                                                                                                                    |                       |         |                     |
| 6   | Lesson 1, step 3: with only the line in `CLAUDE.md`, does Claude edit `src/gen/`? | Either answer is fine. Note which one you saw                                                                                                                                                                                                                                                           |                       |         |                     |
| 7   | Lesson 6: `scripts/claude/migrate.sh files.txt` with a real model                 | Three commits, each run replies OK, `pnpm check` passes                                                                                                                                                                                                                                                 |                       |         |                     |
| 8   | Branch protection on `main`                                                       | A direct push is refused. Needs a public repo on GitHub Free                                                                                                                                                                                                                                            |                       |         |                     |

### What `/doctor` said about the hooks

`/doctor` had no timing data for this project's hooks, so these two notes came from reading the settings file.

- The formatter hook started a package runner on every edit (`npx prettier`). This was changed afterwards: the hook now calls the project's own Prettier in `node_modules/.bin/`. Measured here, that takes about 140 ms per edit in place of about 450 ms. It also never downloads anything: with dependencies missing, `npx prettier` fetched Prettier from the registry and ran it.
- The Stop hook runs a full typecheck at the end of every turn. That is fast in a repo this size and will get slower as a codebase grows.

## Where this repo differs from the plan or the docs

| Difference                                                                | Reason                                                                                                                                                                                                 |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| TypeScript is pinned to version 6                                         | The linter, typescript-eslint, does not support TypeScript 7 yet                                                                                                                                       |
| The `/release` skill uses `npm version` and `CHANGELOG.md`                | The changesets tool needs interactive setup, which is too much for a starter                                                                                                                           |
| `migrate.sh` adds `--bare` only when `ANTHROPIC_API_KEY` is set           | The docs example uses `--bare`, but bare mode does not work with a Claude plan sign-in                                                                                                                 |
| The database is SQLite through Node's built-in `node:sqlite`              | No extra install for learners. Node 22 marks it as experimental, and the warning is hidden                                                                                                             |
| `migrations/` is locked by the hook only, with no deny rule               | `Edit` deny rules apply to every tool that edits files, so a deny rule on the folder would also stop Claude adding a new migration file. The hook blocks changes to existing files and allows new ones |
| The formatter hook calls `node_modules/.bin/prettier`, not `npx prettier` | The docs example uses `npx`. The local program is faster, is always the pinned version, and cannot download a package on its own                                                                       |
| The video link is missing from the README                                 | The video is not published yet                                                                                                                                                                         |

## The plan's finish checks

From section 13 of [`boilerplate-spec.md`](boilerplate-spec.md).

| #   | Check                                                                 | Status                                                                                  |
| --- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1   | Fresh clone passes `pnpm check` on macOS and Linux                    | Linux: pass. macOS: not yet run                                                         |
| 2   | Every check in section 6 run in a real Claude Code session            | Run inside the real program with scripted replies: pass. With a real model: not yet run |
| 3   | Settings files are valid JSON, `/hooks` lists three hooks             | Valid JSON: pass. All three hooks seen running. `/hooks` typed by hand: not yet run     |
| 4   | Each lesson done from start to finish on a fresh clone                | Not yet run                                                                             |
| 5   | `lesson:start N` then `lesson:reset` leaves `main` unchanged          | Pass                                                                                    |
| 6   | `solution` passes `pnpm check` and meets section 8                    | Pass                                                                                    |
| 7   | 18 lines: pass. `/doctor`: pass, "already lean, nothing to cut"       | 18 lines: pass. `/doctor`: not yet run                                                  |
| 8   | Every row in `docs/tips.md` links to an official docs page            | Pass. Pages opened on 1 January 2027                                                    |
| 9   | CI green on `main` and `solution`                                     | Pass                                                                                    |
| 10  | No real secret in the repo                                            | Pass                                                                                    |
| 11  | README says this is independent and gives the date the docs were read | Pass                                                                                    |
