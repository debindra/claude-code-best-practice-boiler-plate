---
name: release
description: Cut a new release. Bumps the version, writes the changelog entry, tags it and pushes the tag.
disable-model-invocation: true
---

1. Make sure you're on main with a clean tree and `pnpm check` passes. If not, stop and ask.
2. Ask whether this is a patch, minor or major release, then run `npm version <patch|minor|major> --no-git-tag-version`.
3. Summarize the PRs merged since the last tag into CHANGELOG.md, one line each, user-facing changes only.
4. Commit package.json and CHANGELOG.md, tag `v<new version>` and push the tag. Stop there and report the tag name.
