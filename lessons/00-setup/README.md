# Lesson 0: Set up and look around

## Goal

Get the project running, and see what Claude Code already knows about it before you type anything.

## Before you start

Install Node 22.13 or newer, pnpm, Git, `jq` and Claude Code 2.1.295 or newer. Sign in to Claude Code once by running `claude`.

The lessons use your own Claude plan. Only lesson 6 runs without you watching, and it stops after 20 turns per file.

## Steps

1. In a terminal, in this folder:

   ```bash
   pnpm install
   pnpm doctor:setup
   pnpm check
   ```

2. Start Claude Code in this folder, the top folder of the repo, with `claude`. If it asks whether you trust the folder, say yes. The hooks only run in a trusted folder.

   Always start it here, not in `src/` or another subfolder. From a subfolder Claude still reads `CLAUDE.md`, but `.claude/settings.json` is not loaded, so none of the locks apply.

3. Type `/context all`. Find `CLAUDE.md` under "Memory files".
4. Type `/hooks`. You should see three: one before edits, one after edits, one when Claude stops.
5. Type `/doctor`. Read what it says about `CLAUDE.md`.
6. Type `/usage`. This is where you look when a task costs more than you expected.

## What you should see

- `pnpm doctor:setup` ends with "All set".
- `pnpm check` ends with all tests passing.
- `CLAUDE.md` is listed as loaded, and `/doctor` has nothing, or very little, to cut from it.

## If it did not work

- `pnpm doctor:setup` names each missing thing and how to install it. Fix those and run it again.
- No hooks in `/hooks`? You probably did not trust the folder, or you started `claude` in a subfolder. Exit, go to the top folder of the repo, run `claude` again and accept.
- Claude keeps getting "Stop hook feedback" about missing type definitions? The dependencies are not installed. Run `pnpm install`.

## Where this is in the video

0:00 to 0:44, the seven old habits. `CLAUDE.md` here is 18 lines on purpose: habit 4 is describing your folders in that file.
