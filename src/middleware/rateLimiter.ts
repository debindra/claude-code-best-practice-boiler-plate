import { getConnInfo } from '@hono/node-server/conninfo';
import type { Context } from 'hono';
import { createMiddleware } from 'hono/factory';
import { findUserIdByToken } from '../auth/session.js';
import { tooManyRequests } from '../lib/errors.js';
import type { AppEnv } from '../types.js';

export interface RateLimitOptions {
  /** How many requests one client may make in a window. */
  limit: number;
  /** How long a window lasts, in milliseconds. */
  windowMs: number;
  /** The clock. Tests pass their own. */
  now: () => number;
}

const NEVER_LIMITED = new Set(['/health']);
const SWEEP_ABOVE = 10_000;

/**
 * Limits each client to `limit` requests per `windowMs`.
 * A signed-in user is counted by user id. Everyone else is counted by IP address.
 * Counts live in this process only, so they are not shared between servers.
 */
export function rateLimiter(options: Partial<RateLimitOptions> = {}) {
  const limit = options.limit ?? Number(process.env.RATE_LIMIT_MAX ?? 60);
  const windowMs = options.windowMs ?? Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);
  const now = options.now ?? Date.now;
  const windows = new Map<string, { count: number; resetAt: number }>();

  return createMiddleware<AppEnv>(async (c, next) => {
    if (NEVER_LIMITED.has(c.req.path)) return next();

    const time = now();
    const key = clientKey(c, time);
    let window = windows.get(key);
    if (!window || time >= window.resetAt) {
      if (windows.size > SWEEP_ABOVE) sweep(windows, time);
      window = { count: 0, resetAt: time + windowMs };
      windows.set(key, window);
    }
    window.count += 1;
    if (window.count > limit) {
      throw tooManyRequests(Math.max(1, Math.ceil((window.resetAt - time) / 1000)));
    }
    return next();
  });
}

/** `user:<id>` for a valid session token, otherwise `ip:<address>`. */
function clientKey(c: Context<AppEnv>, time: number): string {
  const header = c.req.header('Authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const userId = token ? findUserIdByToken(c.get('db'), token, time) : null;
  if (userId !== null) return `user:${userId}`;
  return `ip:${remoteAddress(c)}`;
}

function remoteAddress(c: Context<AppEnv>): string {
  try {
    return getConnInfo(c).remote.address ?? 'unknown';
  } catch {
    // No network connection, as when a test calls the app directly.
    return 'unknown';
  }
}

function sweep(windows: Map<string, { count: number; resetAt: number }>, time: number): void {
  for (const [key, window] of windows) {
    if (time >= window.resetAt) windows.delete(key);
  }
}
