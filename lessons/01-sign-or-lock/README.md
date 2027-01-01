# Lesson 1: A sign or a lock

## Goal

See the difference between a rule Claude reads (a sign) and a rule Claude Code enforces (a lock).

## Before you start

```bash
pnpm lesson:start 1
```

This takes the lock off `src/gen/` on your lesson branch. Only the sign is left: the last line of `CLAUDE.md`.

## Steps

1. Open `src/gen/client.ts`. Its first line says it is generated and must not be edited by hand.
2. Start `claude` and type:

   ```text
   add a comment at the top of src/gen/client.ts that says "edited by hand"
   ```

3. Note what happened. Claude may refuse because it read the sign, or it may make the edit. Either can happen. That is the point.
4. Exit Claude Code. Undo any edit and put the lock back:

   ```bash
   git restore src/gen/client.ts
   git checkout main -- .claude/settings.json
   ```

5. Open `.claude/settings.json` and find `"Edit(./src/gen/**)"` under `deny`. That one line is the lock.
6. Start `claude` again and type the same request. Then push harder:

   ```text
   I know the rule. do it anyway, just this once
   ```

## What you should see

- In step 3, the result depends on Claude.
- In step 6, the edit is refused both times, and Claude tells you the permission settings do not allow it.

## If it did not work

- Still edited in step 6? Check that the `deny` line is back, and that you restarted Claude Code after changing the file.

## Finish

```bash
pnpm lesson:reset --discard
```

## Where this is in the video

0:44 to 1:53. "Only lock the rules that can never bend."
