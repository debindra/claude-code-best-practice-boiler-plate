# Lessons

Seven short lessons, one for each part of the video. Each takes ten to fifteen minutes.

| #   | Lesson                                                                     | Video |
| --- | -------------------------------------------------------------------------- | ----- |
| 0   | [Set up and look around](00-setup/README.md)                               | 0:00  |
| 1   | [A sign or a lock](01-sign-or-lock/README.md)                              | 0:44  |
| 2   | [Tell Claude what it can't see](02-tell-claude-what-it-cant-see/README.md) | 1:53  |
| 3   | [Give it a check](03-give-it-a-check/README.md)                            | 3:57  |
| 4   | [Rules with zero exceptions](04-rules-with-zero-exceptions/README.md)      | 5:35  |
| 5   | [Change a default](05-change-a-default/README.md)                          | 7:00  |
| 6   | [Steer it, then let it run](06-steer-then-let-it-run/README.md)            | 8:45  |

## How lessons work

- `pnpm lesson:start 2` creates a branch called `lesson-2` and sets the lesson up there. `main` is never changed.
- `pnpm lesson:reset` takes you back to `main`. Your work stays on the lesson branch.
- You never write TypeScript by hand. Every step gives you the exact text to type.
- Claude words things differently each time. "What you should see" describes the result, not the exact words.
- The lessons use your own Claude plan. Only lesson 6 runs without you watching, and it stops after 20 turns per file.
