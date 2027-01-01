import type { Context } from 'hono';
import type { z } from 'zod';
import { badRequest } from '../lib/errors.js';

/** Reads the JSON body and checks it against a zod schema. Throws a 400 when it does not fit. */
export async function parseBody<T extends z.ZodType>(c: Context, schema: T): Promise<z.infer<T>> {
  const json: unknown = await c.req.json().catch(() => {
    throw badRequest('The request body must be JSON.', 'invalid_json');
  });
  const result = schema.safeParse(json);
  if (!result.success) {
    const first = result.error.issues[0];
    const where = first?.path.join('.') || 'body';
    throw badRequest(`${where}: ${first?.message ?? 'is not valid'}`, 'invalid_body');
  }
  return result.data;
}
