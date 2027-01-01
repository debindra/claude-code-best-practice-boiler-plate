# Lesson 3: Give it a check

## Goal

Build the rate limiter from your spec, with a check Claude can run by itself. Then watch a Stop hook refuse to let Claude finish.

## Before you start

If you did lesson 2, carry your spec over:

```bash
pnpm lesson:start 3 --from lesson-2
```

If you skipped it, run `pnpm lesson:start 3`. You get an example `SPEC.md`.

## Steps

### Part A: build it with a check

1. Start a fresh `claude` session and type:

   ```text
   build the rate limiter described in SPEC.md. run the tests after each change and keep going until pnpm check passes. when you finish, show me the command you ran and its output
   ```

2. Let it work. It should change code, run the check, read the result and fix what broke, more than once.
3. Run the check yourself: `pnpm check`

### Part B: the Stop hook

4. In another terminal, plant a type error:

   ```bash
   echo 'const n: number = "oops";' > src/oops.ts
   ```

5. Back in Claude Code, ask for something small and unrelated:

   ```text
   add a one-line comment at the top of src/app.ts saying what the file does
   ```

6. Watch what happens when Claude tries to finish.
7. Save your work: `git add -A && git commit -m "Add the rate limiter"`

### Compare with one finished answer

The `solution` branch has a complete rate limiter and its `SPEC.md`. It is one valid answer, not the only one. If your spec made different choices, your code should differ.

```bash
git diff solution -- SPEC.md src/middleware
```

If Git says it does not know `solution`, run `git fetch origin solution:solution` first.

## What you should see

- Part A: Claude ends by showing the command and its output, not just "all tests pass".
- Part B: Claude cannot stop. The typecheck fails, the errors are sent back to it, and it fixes or removes `src/oops.ts` before it finishes.

## If it did not work

- Claude stopped with the type error still there? Type `/hooks` and look for the Stop hook. If it is missing, you did not trust the folder when Claude Code started.

## Where this is in the video

3:57 to 5:35. "Looks done" is not "is done".
