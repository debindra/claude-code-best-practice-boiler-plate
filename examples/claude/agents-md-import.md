# Keeping an existing AGENTS.md

- **What it does:** lets Claude Code read the `AGENTS.md` you already share with other coding tools, as well as `CLAUDE.md`.
- **When to use it:** your repo already has an `AGENTS.md`. Claude Code reads it on its own only until you add a `CLAUDE.md` or `CLAUDE.local.md`. After that it reads the Claude files instead.
- **How to turn it on:** import it from `CLAUDE.md` by adding this line at the top:

```markdown
@AGENTS.md
```

Then keep only the Claude-specific lines below it.

Source: [Share one file with other coding tools](https://code.claude.com/docs/en/memory#share-one-file-with-other-coding-tools). Tried on 1 January 2027 in Claude Code 2.1.358: with this line, the text of both files reached the model.
