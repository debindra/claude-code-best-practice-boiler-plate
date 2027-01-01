# Spec: rate limiting for the notes API

This is one finished answer, written the way the interview in lesson 2 produces a spec. Yours can differ and still be right.

## Goal

Stop one client from flooding the API, without getting in the way of normal use.

## Decisions from the interview

| Question                     | Decision                                                                                        |
| ---------------------------- | ----------------------------------------------------------------------------------------------- |
| Per user or per key?         | Per signed-in user. Requests with no valid sign-in are counted per IP address                   |
| What limit?                  | 60 requests per minute by default. Set with `RATE_LIMIT_MAX` and `RATE_LIMIT_WINDOW_MS`         |
| What kind of window?         | A fixed window that starts with the client's first request                                      |
| What happens over the limit? | 429, the standard error shape, code `rate_limited`, and a `Retry-After` header in whole seconds |
| Is anything never limited?   | `GET /health`, so monitoring keeps working                                                      |
| Where do counts live?        | In memory, in this one process                                                                  |

## Out of scope

- Sharing counts between several servers. With two servers, each one counts on its own, so the real limit doubles. Fixing that needs a shared store and is a separate piece of work.
- Different limits for different routes.
- Trusting `X-Forwarded-For`. The IP address is the one the connection comes from.

## Edge cases that need tests

1. A request under the limit passes.
2. The request that reaches the limit passes; the next one gets 429.
3. After the window ends, requests pass again.
4. Two users do not use up each other's limit.
5. `GET /health` is never limited.
6. The 429 response has a `Retry-After` header with a whole number of seconds, and the standard error body.
7. A request with a bad token is counted with the anonymous requests, not let through uncounted.

## Done when

- `src/middleware/rateLimiter.ts` exists and `src/app.ts` uses it.
- Every edge case above has a passing test.
- The 429 response is listed in `openapi.yaml`.
- `pnpm check` passes.
