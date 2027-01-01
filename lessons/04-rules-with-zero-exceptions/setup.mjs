// Removes the migrations lock, so you can ask Claude to write it and see it work.
export default function setup(h) {
  h.json('.claude/settings.json', (s) => {
    delete s.hooks.PreToolUse;
  });
  h.remove('.claude/hooks/protect-migrations.sh');
  h.remove('tests/claude-config.test.ts');
}
