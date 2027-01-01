import type { Db } from './db.js';

/** Values that middleware stores on each request. */
export type AppEnv = { Variables: { db: Db; userId: number } };
