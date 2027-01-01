# Lesson 5: Change a default

## Goal

Try the settings you change only when a task costs too much, and get a second opinion from a reviewer that cannot edit.

## Before you start

You need a rate limiter to review. Use your own from lesson 3, or the finished one:

```bash
pnpm lesson:start 5 --from lesson-3
# or
pnpm lesson:start 5 --from origin/solution
```

## Steps

1. Start `claude`. Type `/usage` and read where your usage has gone.
2. Type `/effort` and look at the levels. Pick `low`, then ask:

   ```text
   in src/middleware/requestLogger.ts, rename the variable started to startedAt
   ```

3. Set `/effort` back to the level it showed at first.
4. Press `Shift+Tab` a few times. Watch the permission mode change at the bottom of the screen. Leave it where it started.
5. Start a clean, named session for the review:

   ```text
   /clear rate-limiter-review
   ```

6. Ask for the review:

   ```text
   use the reviewer subagent to review the rate limiter against SPEC.md, check every requirement is implemented and the listed edge cases have tests, report gaps that affect correctness and skip style
   ```

7. In another terminal, run `git status`.

## What you should see

- Step 2: a quick, correct rename. A small job does not need more thinking.
- Step 6: a short list of gaps, or one line saying there are none.
- Step 7: nothing changed by the review. The reviewer has only the Read, Grep and Glob tools, so it cannot edit.

## If it did not work

- Claude reviewed it itself and did not use the subagent? Say: `use the reviewer subagent for this`.

## Where this is in the video

7:00 to 8:45. Effort, subagents, and paying for context.
