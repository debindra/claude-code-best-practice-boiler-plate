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

for file in $(cat "$LIST"); do
  echo "== $file"
  claude --bare -p "${PROMPT//\$file/$file}" \
    --allowedTools "Read,Edit,Bash(git add *),Bash(git commit *)" \
    --permission-mode dontAsk \
    --max-turns 20
done
