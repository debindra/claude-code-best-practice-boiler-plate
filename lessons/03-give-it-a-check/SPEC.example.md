# Spec: rate limiting for the notes API

This is an example, for people who skipped lesson 2. Your own spec from the interview is better, because it holds your answers.

## Goal

Stop one client from flooding the API, without getting in the way of normal use.

## Decisions

- **Who is counted:** each signed-in user on their own. Requests with no sign-in are counted per IP address.
- **Limit:** 60 requests in any one-minute window. Both numbers come from configuration.
- **Over the limit:** respond 429 with the standard error shape from `src/lib/errors.ts`, code `rate_limited`, and a `Retry-After` header giving the seconds until the window resets.
- **Never limited:** `GET /health`.
- **Where counts live:** in memory, in this one process.

## Out of scope

- Sharing counts between several servers.
- Different limits for different routes.

## Edge cases that need tests

1. A request under the limit passes.
2. The request that reaches the limit passes; the next one gets 429.
3. After the window ends, requests pass again.
4. Two users do not use up each other's limit.
5. `GET /health` is never limited.
6. The 429 response has a `Retry-After` header with a whole number of seconds.

## Done when

- `src/middleware/rateLimiter.ts` exists and the app uses it.
- Every edge case above has a passing test.
- The 429 response is listed in `openapi.yaml` and `pnpm gen` has been run.
- `pnpm check` passes.
