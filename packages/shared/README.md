# @workheart/shared

The contract between `apps/web` and `apps/api`. Types, zod schemas and constants only — no runtime dependencies beyond `zod`.

```
src/
  constants/     ROLES, LEAVE_TYPES, EMPLOYEE_STATUSES + display labels
  schemas/       zod schemas (request bodies, entities, pagination)
  types/         API envelope types (ApiSuccess, ApiErrorBody, PaginationMeta)
```

## Adding to the contract

1. Put enums and label maps in `constants/`.
2. Put schemas in `schemas/`, and export inferred types alongside them (`export type Employee = z.infer<typeof employeeSchema>`).
3. Export from the barrels (`constants/index.ts`, `schemas/index.ts`).

## Build

Consumed as compiled output, so `apps/*` typecheck after `shared` is built — turbo handles this via `dependsOn: ["^build"]`.

```bash
pnpm --filter @workheart/shared build      # tsc → dist/
pnpm --filter @workheart/shared dev        # tsc --watch
```
