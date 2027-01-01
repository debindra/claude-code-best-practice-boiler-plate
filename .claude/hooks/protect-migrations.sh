#!/bin/bash
# Blocks Claude's Edit and Write tools from changing anything under migrations/.
# A migration that has been committed may already have run somewhere, so it is never edited.
# To change the database, add a new numbered file instead.

INPUT=$(cat)

# Exit 2 if jq can't read the input.
# A missing file_path becomes an empty string, so the script doesn't block the call.
FILE_PATH=$(echo "$INPUT" | jq -er '.tool_input.file_path // ""') || { echo "Blocked: can't read hook input" >&2; exit 2; }

# Work with a path relative to the project folder.
REL="${FILE_PATH#"${CLAUDE_PROJECT_DIR:-$PWD}"/}"

if [[ "$REL" == migrations/* && -e "$FILE_PATH" ]]; then
  echo "Blocked: $REL is a committed migration. Add a new file in migrations/ instead of changing this one." >&2
  exit 2
fi

exit 0
