# Opt-in examples

Nothing in this folder is switched on. The starter works fully without any of it.

Each example says what it does, when to use it and how to turn it on. Settings files are JSON and cannot hold comments, so the notes are here.

These follow the Claude Code docs as read on 1 January 2027. Each one was tried on that day in Claude Code 2.1.358, on Linux. What was tried and what happened is in `docs/verification.md`.

## Sandbox, in strict mode: `sandbox.settings.json`

- **What it does:** puts an operating-system limit on where Claude's shell commands can write and which hosts they can reach. `allowUnsandboxedCommands: false` is strict mode: a failed command cannot be retried outside the sandbox.
- **When to use it:** a deny rule has a gap you care about. `Read(./.env)` stops the Read tool, but a script that opens `.env` can still get through. (Video chapter 4.)
- **How to turn it on:** the simple way is to type `/sandbox` in Claude Code and pick a mode. To use this file, copy its `sandbox` block into `~/.claude/settings.json`. On Linux, first run `sudo apt-get install bubblewrap socat`.
- Source: [Set up Bash sandboxing](https://code.claude.com/docs/en/sandbox-setup.md). That page also says Bash sandboxing is not a security boundary.

## A stricter Stop hook: `stop-hook-run-tests.settings.json`

- **What it does:** Claude cannot finish a turn until `pnpm check` passes, so typecheck, lint and tests all have to be green. The starter's own Stop hook only runs the typecheck.
- **When to use it:** long tasks where you want the tests to be the finish line. It makes every turn slower. After eight blocks in a row, Claude Code lets the turn end anyway. (Video chapter 3.)
- **How to turn it on:** in `.claude/settings.json`, replace the command in the `Stop` hook with the one in this file.
- Source: [Claude Code best practices](https://code.claude.com/docs/en/best-practices.md).

## Telling auto mode what is routine: `auto-mode-allow.settings.json`

- **What it does:** tells auto mode, in plain English, that one kind of action is fine here. The `"$defaults"` entry keeps the built-in rules. Leave it out and you can lose them.
- **When to use it:** auto mode keeps stopping something that is routine in your setup. (Video chapter 5.)
- **How to turn it on:** copy the `autoMode` block into `~/.claude/settings.json` and rewrite the sentence for your own case. `/auto-mode-setup` can help you write it.
- Source: [Auto mode configuration](https://code.claude.com/docs/en/auto-mode-config.md).

## Your own settings: `settings.local.json.example` and `CLAUDE.local.md.example`

- **What they do:** hold settings and preferences that are yours alone. Both real files are in `.gitignore`.
- **When to use them:** you want something the rest of the team should not get, such as extra allowed commands or a different way of explaining things. (Video chapters 2 and 4.)
- **How to turn them on:** copy them to `.claude/settings.local.json` and `CLAUDE.local.md` and edit them.
- Source: [Claude Code best practices](https://code.claude.com/docs/en/best-practices.md).

## Rules for a whole organization: `managed-settings.sample.json`

- **What it does:** shows the shape of a managed settings file. Rules in it apply to everyone in the organization and cannot be overridden by a project.
- **When to use it:** you administer Claude Code for a company or a school and a rule must hold in every repo. (Video chapter 4.)
- **How to turn it on:** an administrator deploys it, as a file on each machine, through device management, or from the claude.ai admin console. Follow [the managed settings docs](https://code.claude.com/docs/en/managed-settings.md). This repo does not cover that step.

## Connecting an outside tool: `mcp.json.example`

- **What it does:** shows the shape of a project MCP file with one HTTP server. The server address in it is a placeholder.
- **When to use it:** the answer Claude needs is in another system that has no command-line tool. If it has one, such as `gh` for GitHub, use that and skip MCP. (Video chapter 2.)
- **How to turn it on:** copy it to `.mcp.json` in the repo root (not inside `.claude/`), put in a real server, and restart Claude Code. It asks you to approve the server the first time. Or let Claude Code write the file: `claude mcp add --transport http <name> --scope project <url>`.
- Source: [MCP](https://code.claude.com/docs/en/mcp.md).

## Keeping an existing `AGENTS.md`: `agents-md-import.md`

See that file. It is a note, not a settings file.
