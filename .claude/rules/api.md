---
paths:
  - 'src/api/**/*.ts'
---

- Validate request bodies with the zod schemas in src/api/schemas/ through parseBody, don't hand-roll checks
- Every new endpoint needs an entry in openapi.yaml, then run pnpm gen. CI fails without it
- Routes that need a sign-in use the requireAuth middleware, they don't read the Authorization header themselves
