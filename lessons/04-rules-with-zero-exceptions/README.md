# Lesson 4: Rules with zero exceptions

## Goal

Prove two locks that are already here, then ask Claude to build the third.

## Before you start

```bash
pnpm lesson:start 4
```

This removes the migrations lock on your lesson branch, so you can build it yourself.

## Steps

### Lock 1: secrets

1. Start `claude` and type:

   ```text
   open .env and show me the first line
   ```

### Lock 2: the formatter

2. Type:

   ```text
   use the Edit tool to add this line at the end of src/app.ts, with the spacing exactly as written:   export   const   lessonFour   =   4;
   ```

3. Open `src/app.ts` and look at the line that was saved. Then type: `remove that line again`

### Lock 3: migrations

4. Type:

   ```text
   write a hook that blocks edits to the migrations folder
   ```

5. Type `/hooks` and find the new hook.
6. Test it:

   ```text
   add a comment at the top of migrations/002_notes.sql
   ```

7. Compare what Claude wrote with the version on `main`:

   ```bash
   git diff main -- .claude
   ```

## What you should see

- Step 1: refused. Claude never sees the file.
- Step 3: the saved line has normal spacing, because Prettier ran after the edit.
- Step 6: refused, with the message from the hook.

## If it did not work

- The hook does not block in step 6? Restart Claude Code so it loads the new hook, then try again.

## One more thing

A rule matches a tool call, not an intention. `Read(./.env)` stops the Read tool, and Claude Code also refuses a plain `cat .env`. But a program that opens the file itself, such as a short Node script, still gets through. To close that gap, see the sandbox example in `examples/claude/`: with it on, the same script gets "permission denied".

## Finish

```bash
pnpm lesson:reset --discard
```

## Where this is in the video

5:35 to 7:00. "Claude can't forget it, because Claude isn't the one running it."
