# Lesson 6: Steer it, then let it run

## Goal

Interrupt and rewind a session, then run Claude Code on three files with nobody watching.

## Before you start

```bash
pnpm lesson:start 6
```

This adds a small logger in `src/lib/logger.ts` and a `files.txt` that lists three files.

## Steps

### Part A: steer

1. Start `claude` and ask for something bigger than you want:

   ```text
   add a GET /v1/notes/:id route
   ```

2. As soon as it starts working, press `Esc`. The turn stops and the work so far stays.
3. Type `/rewind` and go back to before your request.
4. Ask a side question that should not clutter the history:

   ```text
   /btw what does requireAuth do?
   ```

5. Exit Claude Code and run `git restore . && git clean -fd src` to drop anything left over.

### Part B: let it run

6. Answer the five questions for this job before you run it:

   | Question                   | Answer for this job                               |
   | -------------------------- | ------------------------------------------------- |
   | What does done look like?  | Each file uses `log` from `src/lib/logger.ts`     |
   | Can it check its own work? | It replies OK or FAIL for each file               |
   | What can it touch?         | Read, Edit, `git add`, `git commit`. Nothing else |
   | What stops it?             | 20 turns per file                                 |
   | Who signs off?             | You, by reading the three commits                 |

7. Run it:

   ```bash
   scripts/claude/migrate.sh files.txt
   ```

8. Read what it did: `git log --oneline -4` and `pnpm check`

### Part C: a second checkout

9. Start a second session in its own worktree:

   ```bash
   claude -w second-task
   ```

10. In that session, ask: `list the files in this folder, including hidden ones`. Then exit.

## What you should see

- Part B: three commits, one per file, each ending with OK.
- Part C: `.env` is present in the worktree, because it is listed in `.worktreeinclude`.

## If it did not work

- `migrate.sh` says you are not signed in? The `--bare` flag may need an API key in `ANTHROPIC_API_KEY`. If you sign in with a Claude plan, delete `--bare` from `scripts/claude/migrate.sh` and run it again.
- A file came back FAIL? That is the reason to try three files first. Change the prompt, then run it again.
- To remove the worktree afterwards: `git worktree list`, then `git worktree remove <path>`.

## Finish

```bash
pnpm lesson:reset --discard
```

## Where this is in the video

8:45 to 10:20. "Try it on three files. Fix the prompt. Then run the rest."
