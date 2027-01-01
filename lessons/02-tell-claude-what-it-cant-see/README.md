# Lesson 2: Tell Claude what it can't see

## Goal

Fix the same bug with a vague prompt and with a specific one, then let Claude interview you and write a spec.

## Before you start

```bash
pnpm lesson:start 2
```

This plants a bug on your lesson branch: people get signed out and cannot get back in once their session has timed out. The tests still pass, because the test that would catch it is gone.

## Steps

### Part A: the vague prompt

1. Start `claude` and type:

   ```text
   fix the login bug
   ```

2. Watch what Claude has to do before it can start: search, guess, or ask you. Count how many messages it takes you.
3. Throw that attempt away. Type `/clear`, then in another terminal run `git restore .`

### Part B: the specific prompt

4. Type this. It is the example from the Claude Code docs:

   ```text
   users report login fails after the session times out. look at token refresh in src/auth/, write a failing test that reproduces it, then fix it
   ```

5. When Claude is done, check it yourself:

   ```bash
   pnpm vitest run src/auth/refresh.test.ts
   ```

### Part C: the interview

6. Type `/clear`, then:

   ```text
   I want to add rate limiting to the public API but haven't thought it through yet. Interview me until you could write the spec, then write it to SPEC.md.
   ```

7. Answer the questions. There are no wrong answers. If you are unsure, ask Claude what it recommends and why.
8. Save your work:

   ```bash
   git add -A && git commit -m "Fix token refresh and add the rate limiter spec"
   ```

## What you should see

- Part B: a new test that fails first and passes after the fix, in fewer messages than Part A.
- Part C: a `SPEC.md` file that holds your answers.

## If it did not work

- Claude fixed it in Part A as well? That can happen in a repo this small. Compare how much searching it did and whether it wrote a test.
- No `SPEC.md`? Ask: `write what we agreed to SPEC.md`.

## Where this is in the video

1:53 to 3:57. The symptom, the place, and the finish line.
