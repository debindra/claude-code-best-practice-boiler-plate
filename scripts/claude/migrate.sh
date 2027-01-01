#!/bin/bash
# Runs Claude Code once per file, with no one watching.
# Each run gets one small job, a short list of allowed tools, and a cap on turns.
#
# Try it on three files first. Fix the prompt. Then run the rest.
#   scripts/claude/migrate.sh files.txt
#
# Run this on a branch, never on main. See docs/branch-protection.md.

set -u
LIST="${1:-files.txt}"
PROMPT="${MIGRATE_PROMPT:-Migrate \$file to the new logger API in src/lib/logger.ts and commit. Reply OK or FAIL.}"

if [ "$(git branch --show-current)" = "main" ]; then
  echo "Refusing to run on main. Create a branch first." >&2
  exit 1
fi

# --bare starts faster and skips CLAUDE.md and hooks, but it does not use a Claude plan sign-in.
# It needs an API key. So use it only when a key is set, and otherwise run with your normal sign-in.
BARE=""
if [ -n "${ANTHROPIC_API_KEY:-}" ]; then
  BARE="--bare"
else
  echo "No ANTHROPIC_API_KEY set, so running without --bare (uses your Claude sign-in and this project's hooks)." >&2
fi

for file in $(cat "$LIST"); do
  echo "== $file"
  # $BARE is left unquoted on purpose: when it is empty it must add no argument.
  claude $BARE -p "${PROMPT//\$file/$file}" \
    --allowedTools "Read,Edit,Bash(git add *),Bash(git commit *)" \
    --permission-mode dontAsk \
    --max-turns 20
done
