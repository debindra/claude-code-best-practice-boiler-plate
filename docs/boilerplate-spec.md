# Spec: Claude Code best-practices boilerplate

Written 1 January 2027 from an interview with Rajiv. Status: for review. Nothing is built yet.

## 1. Goal

A public GitHub repo that puts every practice from the video "7 Claude Code Habits to Stop in 2027" into real files, so a person can clone it and see each practice work.

It has to serve three groups with one repo:

| Group                    | What they need                                               |
| ------------------------ | ------------------------------------------------------------ |
| Viewers of the video     | Clone it, follow along, see each habit and its fix           |
| Rajiv's own new projects | A clean starter to copy, with no teaching clutter in the way |
| Rajiv's students or team | One shared setup, with short guided exercises                |

## 2. Decisions from the interview

| Question        | Decision                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| Project         | Small TypeScript API, matching the video's running example                                              |
| Structure       | Clean starter at the root, exercises in a separate `lessons/` folder                                    |
| Rate limiter    | Not built in the starter. It is the main exercise. A `solution` branch shows one finished result        |
| Learner level   | New to TypeScript and to Claude Code. Knows basic programming                                           |
| Systems         | macOS and Linux only                                                                                    |
| Guardrails      | Balanced: the important ones on by default, stricter ones opt-in                                        |
| Extras          | Skills and subagents, headless scripts, GitHub Actions CI, MCP server example                           |
| Extra tips      | From other official Claude Code docs pages, and community tips only when the official docs support them |
| Publishing      | Public GitHub repo, MIT licence                                                                         |
| After this spec | Spec only for now. Building is a separate decision                                                      |

## 3. Choices I made where you did not say (please confirm)

1. **Language of the repo:** English only.
2. **Stack:** Node (current LTS, pinned in `.nvmrc`), pnpm, TypeScript in strict mode, Hono for the API, zod for request checks, Vitest for tests, ESLint and Prettier.
3. **Database:** SQLite in a local file, so there is no server to install. If the driver needs a compiler on a fresh machine, fall back to an in-memory store behind the same interface.
4. **Repo name:** `claude-code-best-practices-starter` (open, see section 14).
5. **No Claude in CI:** CI runs tests, lint and typecheck only. It does not call Claude, so no API key is stored in GitHub.
6. **Where this spec lives in the repo:** `docs/boilerplate-spec.md`, not the root. Learners create their own `SPEC.md` in the root during lesson 2, and on macOS `spec.md` and `SPEC.md` are the same file.

## 4. Not in scope

- Windows without WSL.
- Other languages or frameworks (Python, Next.js).
- Deploying the API anywhere.
- A walkthrough video of the repo.
- Managed (organization-wide) settings, beyond one commented sample file.
- Teaching TypeScript. Lessons never ask the learner to write TypeScript by hand.

## 5. The app

A small notes API, just big enough that every file the video shows on screen really exists.

**What ships working, with tests:**

| Path                | What it is                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| `src/api/`          | Routes: `GET /health`, `POST /v1/login`, `POST /v1/refresh`, `GET /v1/notes`, `POST /v1/notes` |
| `src/api/schemas/`  | zod schemas for every request body                                                             |
| `src/auth/`         | Session tokens that expire, and token refresh (`session.ts`, `refresh.ts`)                     |
| `src/middleware/`   | Request logging and error handling. No rate limiter yet                                        |
| `src/lib/errors.ts` | Error helpers. New code must use these                                                         |
| `src/legacy/`       | One old, still-live route written in an older style                                            |
| `src/gen/`          | Generated client types, rebuilt by `pnpm gen` from `openapi.yaml`. Never edited by hand        |
| `migrations/`       | Two numbered SQL files. Never edited after they are committed                                  |
| `openapi.yaml`      | Every endpoint is listed; CI fails if one is missing                                           |
| `tests/`            | Unit tests beside the code, integration tests here (these need `DATABASE_URL`)                 |
| `.env.example`      | The variables the app needs, with safe sample values                                           |

**What is left to build:** `src/middleware/rateLimiter.ts` and its tests.

**Commands** (these are also the "checks" the video talks about):

| Command                                | Does                                |
| -------------------------------------- | ----------------------------------- |
| `pnpm install`                         | Installs everything                 |
| `pnpm dev`                             | Runs the API locally                |
| `pnpm test`                            | Runs all tests                      |
| `pnpm vitest run path/to/file.test.ts` | Runs one test file                  |
| `pnpm tsc --noEmit`                    | Typecheck                           |
| `pnpm lint`                            | ESLint and Prettier check           |
| `pnpm gen`                             | Rebuilds `src/gen/`                 |
| `pnpm check`                           | Typecheck, lint and tests in one go |

## 6. Claude Code files

Each file maps to a chapter of the video. "Check" is how a person proves it works.

### On by default

| File                                        | What it holds                                                                    | Video chapter | Check                                                                            |
| ------------------------------------------- | -------------------------------------------------------------------------------- | ------------- | -------------------------------------------------------------------------------- |
| `CLAUDE.md`                                 | Commands, conventions Claude would get wrong, gotchas. Target: under 40 lines    | 2             | `/doctor` suggests nothing to cut                                                |
| `.claude/rules/api.md`                      | API-only rules, with `paths: "src/api/**/*.ts"`                                  | 2             | `/context all` shows it only when working in `src/api/`                          |
| `.claude/settings.json`, `permissions.deny` | `Read(./.env)`, `Read(./.env.local)`, `Read(./secrets/**)`, `Edit(./src/gen/**)` | 1, 4          | Ask Claude to open `.env`, and to edit `src/gen/client.ts`. Both are refused     |
| `.claude/settings.json`, `PostToolUse` hook | Runs Prettier on each file Claude edits                                          | 4             | Ask Claude to add a badly indented line; the saved file is formatted             |
| `.claude/settings.json`, `PreToolUse` hook  | Blocks edits under `migrations/`, and blocks if the hook itself fails            | 4             | Ask Claude to change a migration; it is refused. `/hooks` lists the hook         |
| `.claude/settings.json`, `Stop` hook        | `pnpm tsc --noEmit 1>&2 \|\| exit 2`                                             | 3             | Add a type error, ask for a small change; Claude cannot finish until it is fixed |
| `.claude/skills/release/SKILL.md`           | Release steps, with `disable-model-invocation: true`                             | 2             | `/release` exists; Claude never starts it on its own                             |     | `.claude/agents/reviewer.md` | Read-only reviewer: `tools: Read, Grep, Glob` | 3, 5 | Ask for a review against `SPEC.md`; the reviewer cannot edit files |
| `.worktreeinclude`                          | `.env`, `.env.local`                                                             | 6             | `claude -w test-tree` gets a copy of `.env`                                      |
| `.gitignore`                                | Ignores `.env*`, `CLAUDE.local.md`, `.claude/settings.local.json`                | 2, 4          | `git status` stays clean after local changes                                     |

### Opt-in, in `examples/claude/`

Each example has a three-line header: what it does, when to use it, how to turn it on.

| Example                                                                           | Video chapter |
| --------------------------------------------------------------------------------- | ------------- |
| Sandbox settings, with the strict option explained                                | 4             |
| A `Stop` hook that runs the tests, not just the typecheck                         | 3             |
| An `autoMode.allow` entry in plain English, keeping `"$defaults"`                 | 5             |
| `CLAUDE.local.md.example` and `settings.local.json.example` for personal settings | 2, 4          |
| A commented sample of managed settings                                            | 4             |
| `.mcp.json.example` connecting one outside tool                                   | 2             |
| Importing an existing `AGENTS.md`                                                 | 2             |

### Scripts, in `scripts/claude/`

| Script       | What it shows                                                                                                                      | Video chapter |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `migrate.sh` | The `claude --bare -p` loop with `--allowedTools`, `--permission-mode dontAsk`, `--max-turns 20`, and an OK or FAIL reply per file | 6             |
| `README.md`  | Ready-to-paste `/loop`, `/schedule` and `/batch` examples, with the warning to protect `main` first                                | 6             |

## 7. Lessons

Seven lessons, one per part of the video. Rules for all of them:

- **The root is never left broken.** `pnpm lesson:start N` creates a branch `lesson-N` and applies that lesson's setup (for example, planting a bug). `pnpm lesson:reset` returns to `main`.
- **One page each,** in `lessons/NN-name/README.md`, always in this order: Goal, Before you start, Steps, What you should see, If it did not work, Where this is in the video.
- **Steps give the exact text to type.** No TypeScript is written by hand.
- **Ten to fifteen minutes each.**
- **Honest about variation.** Claude's wording differs between runs, so "What you should see" describes the result, not the exact words.

| #   | Lesson                        | The learner does                                                                                                                                             | Done when                                                              |
| --- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| 0   | Set up and look around        | Installs, runs `pnpm check`, opens Claude Code, runs `/doctor` and `/usage`                                                                                  | All checks pass and both commands run                                  |
| 1   | A sign or a lock              | Reads the `src/gen/` rule as a line in `CLAUDE.md`, then tries the edit with the deny rule on                                                                | The edit is refused every time                                         |
| 2   | Tell Claude what it can't see | Fixes a planted login bug twice: once with "fix the login bug", once with a specific prompt. Then runs the "interview me" prompt for the rate limiter        | The bug's test passes, and `SPEC.md` exists                            |
| 3   | Give it a check               | Builds the rate limiter from `SPEC.md` in a fresh session, with "run the tests and keep going until they pass". Then sees the `Stop` hook catch a type error | Rate limiter tests pass, with the command and output shown as evidence |
| 4   | Rules with zero exceptions    | Proves the `.env` rule and the formatter hook. Asks Claude to write the migrations hook (the lesson branch removes it first). Checks `/hooks`                | All three locks are shown working                                      |
| 5   | Change a default              | Tries `/effort`, `Shift+Tab`, a named `/clear`, and a reviewer subagent checking the rate limiter against `SPEC.md`                                          | The reviewer reports gaps without editing anything                     |
| 6   | Steer it, then let it run     | Uses `Esc`, `/rewind` and `/btw`. Runs `migrate.sh` on three files only. Starts a second session in a worktree                                               | Three files migrated with OK replies, and the worktree has its `.env`  |

**Cost note in lesson 0:** the lessons use the learner's own Claude plan. Lesson 6 is the only unattended run, and it is capped by `--max-turns`.

## 8. The rate limiter and the `solution` branch

On `main`, learners write their own `SPEC.md` by interview, so their answers can differ. The `solution` branch shows one complete result so they have something to compare with:

- Its own `SPEC.md`, written in the interview style.
- Limits are per signed-in user, and per IP address for requests that are not signed in.
- A fixed time window, with the limit and window length set in configuration.
- Over the limit: status 429 with a `Retry-After` header, using the helpers in `src/lib/errors.ts`.
- `GET /health` is never limited.
- Counts are kept in memory. The spec says plainly that this does not work across several servers.
- Tests cover: under the limit, at the limit, over the limit, window reset, two users not affecting each other, and the health route.
- An entry in `openapi.yaml` for the 429 response.

The lessons say clearly that the solution is one valid answer, not the only one.

## 9. Extra tips

All extra tips go in one file, `docs/tips.md`, as a table:

| Column                        | Meaning                                   |
| ----------------------------- | ----------------------------------------- |
| Tip                           | One sentence                              |
| Where it is used in this repo | A file path, or "not used, for reference" |
| Source                        | Link to the official docs page            |
| Checked on                    | Date                                      |

Rules:

- A tip is included only if an official Claude Code docs page supports it. A community tip with no official support is left out.
- Tips already confirmed on the best-practices page, which the video only touched or skipped, go in first: the code intelligence plugin, `/context all`, `/doctor prompt-audit`, `CLAUDE.local.md`, `AGENTS.md` import, `/fewer-permission-prompts`, `/auto-mode-setup`, `--max-budget-usd`, `claude agents`, worktree cleanup.
- Everything else (for example the exact `.mcp.json` format and hook options) must be checked against its own docs page while building. I have not checked those pages yet.

## 10. Other docs in the repo

| File                        | Purpose                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `README.md`                 | What this is, a two-minute quick start, a map of every Claude Code file, a link to the video                              |
| `docs/video-map.md`         | Video chapter and time, next to the files and lesson that go with it                                                      |
| `docs/use-as-starter.md`    | How to copy the repo for a real project: what to delete (lessons, demo app), what to keep, what to rewrite in `CLAUDE.md` |
| `docs/for-teachers.md`      | How to run the lessons with a class, and what students need installed                                                     |
| `docs/branch-protection.md` | How to protect `main` on GitHub before any unattended run                                                                 |
| `docs/boilerplate-spec.md`  | This spec                                                                                                                 |
| `LICENSE`                   | MIT                                                                                                                       |

## 11. CI

`.github/workflows/ci.yml`, on every pull request and on pushes to `main`: install, typecheck, lint, tests, and a check that every route appears in `openapi.yaml`. It runs on Linux only and uses no secrets.

## 12. What a learner must have installed

Listed in the README, with a `pnpm doctor:setup` script that checks each one and says what is missing: Node (the pinned version), pnpm, Git, `jq` (the formatter hook needs it), and Claude Code, signed in.

## 13. How we know it is finished

Every line is a pass or fail check.

1. On a fresh clone on macOS and on Linux, `pnpm install` then `pnpm check` passes with no other setup.
2. Every "Check" in section 6 has been run by hand in a real Claude Code session, and the result is recorded in `docs/verification.md` with the date and the Claude Code version.
3. Every settings file is valid JSON, and `/hooks` lists all three hooks.
4. Each lesson has been done from start to finish on a fresh clone, in under fifteen minutes, by following only its README.
5. `pnpm lesson:start N` followed by `pnpm lesson:reset` leaves `main` unchanged, for every N.
6. The `solution` branch passes `pnpm check`, and its rate limiter meets every point in section 8.
7. `CLAUDE.md` is under 40 lines, and `/doctor` suggests no cuts.
8. Every row in `docs/tips.md` has a working link to an official docs page.
9. CI is green on `main` and on `solution`.
10. Nothing in the repo contains a real secret. `.env` is not committed.
11. The README states that this is an independent project, not an official Anthropic one, and gives the date the docs were read.

## 14. Open questions for you

1. **Repo name.** Is `claude-code-best-practices-starter` fine, or do you want your channel name in it?
2. **Nepali.** Should the README or the lessons also have a Nepali version for your students?
3. **Who checks section 13, point 2?** Those checks need a real Claude Code session. Will you run them on your machine, or should the builder record them?
4. **Your own tips.** You chose official docs and verified community tips as sources. If you have tips of your own, they can go in `docs/tips.md` under a separate "From experience" heading, clearly labelled.

## 15. Risks

| Risk                                                                | What the spec does about it                                                                            |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| The docs change after 1 January 2027                                | Every doc file carries the date read; `docs/verification.md` records the Claude Code version tested    |
| Claude behaves differently between runs, so a lesson does not match | Lessons describe results, not exact wording, and each has an "If it did not work" section              |
| A beginner's machine lacks `jq` or the right Node                   | `pnpm doctor:setup` checks before lesson 0                                                             |
| Teaching files get in the way of using it as a starter              | Lessons live only in `lessons/`; `docs/use-as-starter.md` lists exactly what to delete                 |
| A learner runs something unattended on `main`                       | Lesson 6 runs on a lesson branch, is capped by `--max-turns`, and links to the branch protection notes |

## 16. Suggested build order

1. The app and its tests, until `pnpm check` passes.
2. `CLAUDE.md`, the rules file and the deny rules.
3. The three hooks, each proved with its check.
4. The skill, the subagent, `.worktreeinclude` and the scripts.
5. The opt-in examples, each checked against its docs page.
6. The lesson tooling, then lessons 0 to 6, each one walked through.
7. The `solution` branch.
8. The docs in section 10, then CI.
9. All of section 13, recorded in `docs/verification.md`.
