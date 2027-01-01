# Using this as the start of a real project

The teaching parts and the starter parts are kept apart on purpose. This page lists what to delete, what to keep and what to rewrite.

## 1. Make your own copy

On GitHub, choose **Use this template** if the repo shows that button, or:

```bash
git clone <this repo> my-project
cd my-project
rm -rf .git && git init
pnpm install
pnpm doctor:setup
pnpm check
```

## 2. Delete the teaching parts

```bash
rm -rf lessons scripts/lesson.mjs tests/lessons.test.ts
rm docs/video-map.md docs/for-teachers.md docs/boilerplate-spec.md docs/verification.md
```

Then, in `package.json`, delete the two scripts `lesson:start` and `lesson:reset`.

## 3. Decide what to do with the demo app

| Part                                   | Keep if                       | If you delete it, also                                                                                                       |
| -------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `src/api/notes.ts`, `src/legacy/`      | Never. They are examples      | Remove their routes from `src/app.ts` and `openapi.yaml`, run `pnpm gen`, and remove the `src/legacy/` line from `CLAUDE.md` |
| `src/auth/`, login and refresh         | You want token sign-in        | Remove `src/middleware/requireAuth.ts` and the auth routes                                                                   |
| `migrations/`                          | You use SQL migrations        | Remove the PreToolUse hook and `.claude/hooks/protect-migrations.sh`, and their line in `CLAUDE.md`                          |
| `src/gen/`, `openapi.yaml`, `pnpm gen` | You generate code from a spec | Remove `Edit(./src/gen/**)`, the `pnpm gen` lines in `CLAUDE.md`, and `tests/openapi.test.ts`                                |
| `SEED_DEMO_USER` in `.env.example`     | Never in production           | Remove the `seedDemoUser` line in `src/index.ts` and the function in `src/auth/users.ts`                                     |

After each deletion, run `pnpm check`. `tests/claude-config.test.ts` checks the Claude Code files, so update it when you remove a lock on purpose.

The database is SQLite through Node's built-in `node:sqlite`, which Node 22 still marks as experimental. For a real service, plan to replace `src/db.ts` with your own database client.

## 4. Keep these

- `.claude/settings.json`: the deny rules for secrets, the formatter hook and the Stop hook fit most projects.
- `.claude/agents/reviewer.md`: it has no project details in it.
- `.claude/skills/release/SKILL.md`: keep the shape, rewrite the steps for how you release.
- `.worktreeinclude`, `.gitignore`, `examples/claude/`, `scripts/claude/`.
- `.github/workflows/ci.yml` and [`docs/branch-protection.md`](branch-protection.md).

## 5. Rewrite `CLAUDE.md`

Keep the three headings. Replace the lines under them.

| Heading     | Put here                                                               | Leave out                                                          |
| ----------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Commands    | The exact commands to install, check, test one file, and generate code | Commands Claude can read from `package.json` and would guess right |
| Conventions | Choices Claude would get wrong by default                              | Anything a linter already enforces                                 |
| Gotchas     | Things that look broken but are not, and things that must never change | A tour of the folders                                              |

Then run `/doctor` in Claude Code. It points out lines Claude could work out from the code. Delete those.

For each line, ask: would Claude get this wrong without it? If not, cut it. If the rule can never bend, make it a lock in `.claude/settings.json` and keep one line in `CLAUDE.md` that says so.

## 6. Rewrite `.claude/rules/api.md`

Change `paths:` to match your folders, and the rules to match your API style. Add more files in `.claude/rules/` for other areas. Each loads only when Claude works on matching files.

## 7. Replace the licence name and the README

`LICENSE` carries the name of this repo's author. Put your own name there, and write a README for your project.
