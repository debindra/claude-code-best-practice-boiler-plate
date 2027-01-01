# Running the lessons with a class

## What each student needs

- A computer running macOS or Linux. On Windows, use WSL2 with Ubuntu; plain Windows is not supported.
- Node 22.13 or newer, pnpm, Git and `jq`.
- Claude Code 2.1.295 or newer, signed in with their own Claude plan or API key.
- Their own copy of this repo.

Ask students to do lesson 0 before the first class. `pnpm doctor:setup` tells them exactly what is missing, which saves the first twenty minutes.

They do not need to know TypeScript. Every step gives the exact text to type, and Claude writes the code.

## Cost

The lessons use each student's own Claude usage. Lessons 2 and 3 use the most, because Claude builds a feature. Lesson 6 is the only unattended run, and it stops after 20 turns per file, on three files.

## Suggested plan

| Session      | Lessons | Time   | The point to land                                                   |
| ------------ | ------- | ------ | ------------------------------------------------------------------- |
| Before class | 0       | 15 min | Everything installed, `pnpm check` green                            |
| 1            | 1, 2    | 45 min | A sign versus a lock. A specific prompt beats a vague one           |
| 2            | 3, 4    | 45 min | Give Claude a check it can run. Hooks cannot be forgotten           |
| 3            | 5, 6    | 45 min | Change defaults on purpose. Five questions before an unattended run |

Each lesson is ten to fifteen minutes of doing. The rest of the time is for comparing results.

## Things worth discussing

- **Lesson 1, step 3.** Some students will see Claude refuse, others will see it edit the file. That split is the lesson: a sign depends on judgment, a lock does not.
- **Lesson 2.** Ask students to compare their `SPEC.md` files. They will differ, and that is fine. Ask which questions Claude asked that they had not thought about.
- **Lesson 3.** Ask each student for the evidence: the command and its output. "It says it passes" is not evidence.
- **Lesson 4.** Compare the hooks Claude wrote with the one on `main`. Does each one allow a new migration file?
- **Lesson 6.** Ask students to answer the five questions for a job from their own work.

## How lesson branches work

- `pnpm lesson:start N` creates the branch `lesson-N` and commits that lesson's setup there.
- A student's work stays on their lesson branch. `main` is never changed.
- `pnpm lesson:reset` returns to `main`. Add `--discard` to drop unsaved changes.
- To redo a lesson: `git branch -D lesson-N`, then start it again.
- Lesson 3 can continue from lesson 2 (`--from lesson-2`), and lesson 5 from lesson 3 or from the finished answer (`--from solution`).

To see what a student did, ask for `git log --oneline main..lesson-N` and `git diff main lesson-N --stat`.

## Common problems

| Problem                               | Cause                                                              | Fix                                                                                   |
| ------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| `/hooks` shows nothing                | The folder was not trusted, or `claude` was started in a subfolder | Exit, go to the top folder of the repo, run `claude` again, accept the trust question |
| The formatter hook does nothing       | `jq` is not installed, or `pnpm install` was not run               | `pnpm doctor:setup` shows the install command                                         |
| `pnpm lesson:start` refuses           | There are unsaved changes                                          | Commit them, or `pnpm lesson:reset --discard`                                         |
| Claude's output differs from the page | Normal. Wording changes between runs                               | Compare the result, not the words                                                     |
| Integration tests are skipped         | No `.env` file                                                     | `pnpm doctor:setup` creates it                                                        |

## What has and has not been tested

See [`verification.md`](verification.md). Run each lesson yourself once before you teach it.
