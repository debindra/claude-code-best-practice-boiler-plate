# Running Claude Code without watching

These are the examples from chapter 6 of the video. Before any of them, ask the five questions:

1. Does Claude know what done looks like?
2. Can it check its own work?
3. What is it allowed to touch?
4. What stops it?
5. Who signs off?

## One small job per file: `migrate.sh`

```bash
git switch -c logger-migration
printf 'src/index.ts\nsrc/middleware/requestLogger.ts\nsrc/middleware/errorHandler.ts\n' > files.txt
scripts/claude/migrate.sh files.txt
```

The script refuses to run on `main`. Each run may only read, edit, `git add` and `git commit`, and stops after 20 turns. Lesson 6 walks through it.

About `--bare`: it makes scripted runs start faster by skipping `CLAUDE.md`, hooks, skills and MCP servers. It does not use a Claude plan sign-in, so it needs `ANTHROPIC_API_KEY`. The script adds `--bare` only when that key is set. Without a key it runs with your normal sign-in, and this project's hooks run too. Deny rules apply either way. Source: [Run Claude Code programmatically](https://code.claude.com/docs/en/headless.md).

## On a timer, while your session is open: `/loop`

```text
/loop 15m check CI on this branch, and if it's red pull the failing job's log, fix it and push
```

## In the cloud, with your laptop closed: `/schedule`

Run `/schedule` inside Claude Code and describe the job and when it should run.

Protect `main` first (see `docs/branch-protection.md`), and watch the first few runs.

## One big mechanical change: `/batch`

```text
/batch migrate every handler to the v2 response helpers
```

Claude Code splits the work into units and shows you the plan before it starts.
