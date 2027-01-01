# Protect `main` before any unattended run

When Claude Code runs without you watching (`migrate.sh`, `/loop`, `/schedule`, CI jobs), the fifth question is "who signs off?". Branch protection is how GitHub enforces the answer: nothing reaches `main` without a pull request and green checks.

The settings in `.claude/settings.json` are not enough for this. The `ask` rule for `git push` only matches commands that start with `git push`, and it only applies inside Claude Code. Branch protection applies to everyone and everything.

## Check your plan first

On GitHub Free, protected branches work in public repos only. For a private repo you need GitHub Pro, Team or Enterprise. See [About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).

If your repo is private on the Free plan, use the local rules below until you make it public or upgrade.

## Set it up on GitHub

1. Open the repo on GitHub, then **Settings**, then **Branches**.
2. Choose **Add branch protection rule** (or **Add branch ruleset**).
3. Branch name pattern: `main`.
4. Turn on:
   - **Require a pull request before merging**
   - **Require status checks to pass before merging**, and pick the `check` job from `.github/workflows/ci.yml`. It appears in the list after CI has run once
   - **Do not allow bypassing the above settings**, so the rule also applies to you
5. Leave **Allow force pushes** and **Allow deletions** off.
6. Save.

## Prove it

```bash
git switch main
git commit --allow-empty -m "test: should be rejected"
git push
```

The push should be refused. Then undo the local commit:

```bash
git reset --hard origin/main
```

## Local rules, with or without GitHub protection

- Run unattended jobs on a branch. `scripts/claude/migrate.sh` refuses to run on `main`.
- Give each run a short list of allowed tools and a turn limit, as `migrate.sh` does.
- Do not give an unattended run permission to push. Read the commits, then push yourself.
- Watch the first few runs of anything new.
