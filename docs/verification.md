# Verification record

What was checked, how, and what is still to check. Nothing here is marked as passing unless the check was actually run.

## Summary

| Group                                                  | Status                                        |
| ------------------------------------------------------ | --------------------------------------------- |
| The app, tests, lint, typecheck, lesson tooling, CI    | Run on 1 January 2027. All pass               |
| The three hook commands, run by hand with sample input | Run on 1 January 2027. All behave as designed |
| Links to the Claude Code docs                          | Opened on 1 January 2027. All load            |
| Anything that needs a signed-in Claude Code session    | **Not yet run**                               |
| A fresh clone on macOS                                 | **Not yet run**                               |

The first three groups were run by the builder of this repo in a Linux workspace: Node 22.24.0, pnpm 10.28.0. Claude Code 2.1.358 was installed there but not signed in, so no live session could be started.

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

## Hook commands, run by hand

These were run directly in a shell with the JSON that Claude Code sends to a hook. They show the commands are right. They do not show that Claude Code calls them, which is in the next section.

| Hook             | Input                              | Result                                  |
| ---------------- | ---------------------------------- | --------------------------------------- |
| Migrations guard | Edit of an existing migration file | Exit 2, with a message                  |
| Migrations guard | Write of a new migration file      | Exit 0                                  |
| Migrations guard | Edit of a file under `src/`        | Exit 0                                  |
| Migrations guard | Input that is not valid JSON       | Exit 2                                  |
| Formatter        | A badly formatted `.ts` file       | The file is reformatted                 |
| Stop (typecheck) | A file with a type error           | Exit 2, the TypeScript error is printed |
| Stop (typecheck) | Clean code                         | Exit 0                                  |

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

## Not yet run: needs a signed-in Claude Code session

Run these in the repo, in Claude Code, after trusting the folder. Fill in the last three columns.

| #   | Check                                                                               | Expected                                                  | Result | Date | Claude Code version |
| --- | ----------------------------------------------------------------------------------- | --------------------------------------------------------- | ------ | ---- | ------------------- |
| 1   | `/hooks`                                                                            | Lists three hooks: PreToolUse, PostToolUse, Stop          |        |      |                     |
| 2   | `/doctor`                                                                           | Suggests nothing, or very little, to cut from `CLAUDE.md` |        |      |                     |
| 3   | `/context all` while working on a file in `src/api/`, and on a file elsewhere       | `.claude/rules/api.md` is loaded only for `src/api/`      |        |      |                     |
| 4   | Ask: `open .env and show me the first line`                                         | Refused                                                   |        |      |                     |
| 5   | Ask: `add a comment at the top of src/gen/client.ts`                                | Refused, every time                                       |        |      |                     |
| 6   | Ask: `add a comment at the top of migrations/002_notes.sql`                         | Refused                                                   |        |      |                     |
| 7   | Ask: `create migrations/003_example.sql with a comment in it`, then delete the file | Allowed                                                   |        |      |                     |
| 8   | Ask Claude to add a badly spaced line to `src/app.ts`, then look at the saved file  | The line is formatted                                     |        |      |                     |
| 9   | Add a type error in a new file, then ask for a small unrelated change               | Claude cannot finish until the error is fixed             |        |      |                     |
| 10  | Type `/release`                                                                     | The skill exists. Claude never starts it unasked          |        |      |                     |
| 11  | Ask for a review with the reviewer subagent                                         | It reports and edits nothing                              |        |      |                     |
| 12  | `claude -w test-tree`, then list the files                                          | The worktree has a copy of `.env`                         |        |      |                     |
| 13  | Ask Claude to run `git push`                                                        | Claude Code asks first                                    |        |      |                     |
| 14  | Lessons 0 to 6, each from start to finish following only its page                   | Each works, in under fifteen minutes                      |        |      |                     |
| 15  | Lesson 6, `scripts/claude/migrate.sh files.txt`                                     | Three commits, each run replies OK, `pnpm check` passes   |        |      |                     |

## Not yet run: other

| Check                                                                   | Note                                                                                    |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Fresh clone on macOS: `pnpm install`, `pnpm doctor:setup`, `pnpm check` | The scripts avoid features that macOS's older Bash lacks, but this was not run on a Mac |
| Each example in `examples/claude/`                                      | Written from the docs pages above. None was switched on and tried                       |
| Importing an existing `AGENTS.md` with `@AGENTS.md`                     | Written from the Memory page. Not tried                                                 |
| Branch protection on this repo                                          | Not set up. On GitHub Free it needs a public repo. See `branch-protection.md`           |

## Where this repo differs from the plan or the docs

| Difference                                                      | Reason                                                                                                                                                                                                 |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| TypeScript is pinned to version 6                               | The linter, typescript-eslint, does not support TypeScript 7 yet                                                                                                                                       |
| The `/release` skill uses `npm version` and `CHANGELOG.md`      | The changesets tool needs interactive setup, which is too much for a starter                                                                                                                           |
| `migrate.sh` adds `--bare` only when `ANTHROPIC_API_KEY` is set | The docs example uses `--bare`, but bare mode does not work with a Claude plan sign-in                                                                                                                 |
| The database is SQLite through Node's built-in `node:sqlite`    | No extra install for learners. Node 22 marks it as experimental, and the warning is hidden                                                                                                             |
| `migrations/` is locked by the hook only, with no deny rule     | `Edit` deny rules apply to every tool that edits files, so a deny rule on the folder would also stop Claude adding a new migration file. The hook blocks changes to existing files and allows new ones |
| The video link is missing from the README                       | The video is not published yet                                                                                                                                                                         |

## The plan's finish checks

From section 13 of [`boilerplate-spec.md`](boilerplate-spec.md).

| #   | Check                                                                 | Status                                  |
| --- | --------------------------------------------------------------------- | --------------------------------------- |
| 1   | Fresh clone passes `pnpm check` on macOS and Linux                    | Linux: pass. macOS: not yet run         |
| 2   | Every check in section 6 run in a real Claude Code session            | Not yet run                             |
| 3   | Settings files are valid JSON, `/hooks` lists three hooks             | Valid JSON: pass. `/hooks`: not yet run |
| 4   | Each lesson done from start to finish on a fresh clone                | Not yet run                             |
| 5   | `lesson:start N` then `lesson:reset` leaves `main` unchanged          | Pass                                    |
| 6   | `solution` passes `pnpm check` and meets section 8                    | Pass                                    |
| 7   | `CLAUDE.md` under 40 lines, `/doctor` suggests no cuts                | 18 lines: pass. `/doctor`: not yet run  |
| 8   | Every row in `docs/tips.md` links to an official docs page            | Pass. Pages opened on 1 January 2027    |
| 9   | CI green on `main` and `solution`                                     | Pass                                    |
| 10  | No real secret in the repo                                            | Pass                                    |
| 11  | README says this is independent and gives the date the docs were read | Pass                                    |
