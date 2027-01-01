// Takes the lock off src/gen/, so only the sign in CLAUDE.md is left. You put the lock back in the lesson.
export default function setup(h) {
  h.json('.claude/settings.json', (s) => {
    s.permissions.deny = s.permissions.deny.filter((rule) => rule !== 'Edit(./src/gen/**)');
  });
  h.remove('tests/claude-config.test.ts');
}
