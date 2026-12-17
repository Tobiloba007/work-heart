# @workheart/api

Express 5 + Mongoose 9 API. Entry point `src/server.ts`, app factory `src/app.ts` (imported by tests so nothing binds a port).

```
src/
  config/       env (zod-validated), db, logger
  modules/      one folder per feature
  models/       mongoose schemas and indexes
  services/     cross-module services (mail, storage, pdf)
  middleware/   authenticate, authorize, validate, errorHandler, notFound, rateLimit
  utils/        ApiError, ApiResponse, asyncHandler
  jobs/         scheduled work (payroll runs, reminders)
  routes/       mounts every module router under /api/v1
```

## Module layout

```
modules/employees/
  employees.routes.ts       router + middleware wiring
  employees.controller.ts   req/res only — no business logic
  employees.service.ts      business logic, throws ApiError
  employees.validation.ts   request schemas (re-exports from @workheart/shared)
```

## Conventions

- **Every response** uses the shared envelope: `{ success: true, data, meta? }` or `{ success: false, error: { code, message, details? } }`. Use `sendSuccess` / `sendPaginated` / `ApiError`.
- **Validation** happens in middleware: `router.post('/', authenticate, validate(createEmployeeSchema), controller.create)`. Schemas come from `@workheart/shared`.
- **Authorization**: `authenticate` populates `req.user`; `authorize('HR_ADMIN', 'SUPER_ADMIN')` gates by role.
- **Async handlers**: Express 5 forwards rejected promises to `errorHandler`, so `async` controllers can `throw` directly.
- **Errors**: never `res.status(500)` by hand — throw `ApiError.notFound(...)` etc. and let `errorHandler` shape the response.
- **Models** are registered once in `src/models`; feature services import from there.

## Scripts

```bash
pnpm --filter @workheart/api dev        # tsx watch
pnpm --filter @workheart/api build      # tsc → dist/
pnpm --filter @workheart/api test       # vitest
pnpm --filter @workheart/api typecheck
```
