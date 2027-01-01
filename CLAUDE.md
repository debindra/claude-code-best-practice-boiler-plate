# Commands

- Install: pnpm install
- Everything at once (typecheck, lint, tests): pnpm check
- Run one test file: pnpm vitest run path/to/file.test.ts
- Typecheck: pnpm tsc --noEmit
- After changing openapi.yaml: pnpm gen

# Conventions

- Use the error helpers in src/lib/errors.ts, never throw raw strings
- src/legacy/ is still live but don't copy its patterns into new code
- Functions that depend on the time take `now` as a parameter, so tests can set it

# Gotchas

- Integration tests need DATABASE_URL set, see .env.example. Without it they are skipped, not failed
- src/gen/ is rebuilt by pnpm gen and migrations/ files are never changed once committed. Both are locked in .claude/settings.json; add a new migration file instead
