// Plants the login bug from the video: refresh stops working once the session has timed out.
// It also removes the one test that would catch it, so `pnpm check` still passes.
export default function setup(h) {
  h.edit(
    'src/auth/refresh.ts',
    "'SELECT user_id, refresh_expires_at FROM sessions WHERE refresh_token = ?'",
    "'SELECT user_id, expires_at FROM sessions WHERE refresh_token = ?'",
  );
  h.edit(
    'src/auth/refresh.ts',
    'if (Number(row.refresh_expires_at) <= now) {',
    'if (Number(row.expires_at) <= now) {',
  );
  h.edit(
    'src/auth/refresh.test.ts',
    `test('refresh gives a new session after the old session has timed out', () => {
  const old = createSession(db, userId, now);
  const later = now + SESSION_TTL_MS + 60_000;
  const fresh = refreshSession(db, old.refreshToken, later);
  expect(findUserIdByToken(db, fresh.token, later)).toBe(userId);
});

`,
    '',
  );
  h.edit(
    'src/auth/refresh.test.ts',
    "import { createSession, findUserIdByToken, REFRESH_TTL_MS, SESSION_TTL_MS } from './session.js';",
    "import { createSession, REFRESH_TTL_MS } from './session.js';",
  );
}
