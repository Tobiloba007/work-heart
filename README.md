# WorkHeart

HRMS monorepo: a Next.js frontend and an Express + MongoDB API sharing one set of types and validation rules.

```
apps/
  web/            Next.js 16 (App Router, React 19, TypeScript, Tailwind v4)
  api/            Express 5 + Mongoose 9 + TypeScript
packages/
  shared/         Types, zod schemas and constants — imported by both apps
```

## Requirements

- Node.js >= 20.9 (Node 24 recommended)
- pnpm 12 (`corepack enable pnpm`)
- MongoDB 7, either local or via Docker

## Getting started

```bash
pnpm install

# env files (already created for local dev — regenerate from the template if needed)
cp .env.example apps/api/.env
cp .env.example apps/web/.env.local   # keep only the NEXT_PUBLIC_* lines

# database
docker compose up -d          # or: brew services start mongodb-community

pnpm dev                      # web on :3000, api on :4000
```

- Web: http://localhost:3000 → redirects to `/overview`
- API: http://localhost:4000/api/v1/health
- Mongo UI (docker): http://localhost:8081

## Scripts

| Command          | What it does                                |
| ---------------- | ------------------------------------------- |
| `pnpm dev`       | Runs every workspace in watch mode (turbo)  |
| `pnpm build`     | Builds `shared` first, then `web` and `api` |
| `pnpm typecheck` | `tsc --noEmit` across all packages          |
| `pnpm lint`      | ESLint (web)                                |
| `pnpm test`      | Vitest (api, shared)                        |
| `pnpm format`    | Prettier across the repo                    |
| `pnpm clean`     | Removes build output                        |

Scope a command to one app with a filter:

```bash
pnpm --filter @workheart/api test
pnpm --filter @workheart/web dev
```

## Conventions

**Shared contract.** Anything both sides need — `Employee`, `LeaveRequest`, request bodies, enums — lives in `packages/shared`. The frontend form and the API validator import the _same_ zod schema, so a rule changes once and both sides fail to compile if they drift.

**Feature folders, not layers.** Backend code lives in `apps/api/src/modules/<feature>/`; frontend code in `apps/web/src/features/<feature>/`. A feature may import from `components/ui`, `lib`, `hooks` and `@workheart/shared` — never from another feature.

**Server state vs UI state.** Server data goes through React Query (`features/*/hooks`). Zustand (`src/stores`) is for UI state only.

**Validation order.** `validate(schema)` middleware parses and coerces the request before the controller runs; controllers never trust raw input.

## Adding a new module

1. `packages/shared/src/schemas/<thing>.ts` — zod schema + inferred types, export from the barrel.
2. `apps/api/src/modules/<thing>/` — `routes` → `controller` → `service` → `models/<Thing>.ts`, then mount the router in `apps/api/src/routes/index.ts`.
3. `apps/web/src/features/<thing>/` — `api.ts`, `hooks/`, `components/`.
4. `apps/web/src/app/(dashboard)/<thing>/page.tsx` — the route.

## Deployment notes

- `apps/web` deploys to Vercel or any Node host (`next build && next start`); set `NEXT_PUBLIC_API_URL`.
- `apps/api` runs on any Node host (`pnpm --filter @workheart/api build && node apps/api/dist/server.js`); set `MONGODB_URI`, the JWT secrets and `CORS_ORIGIN`.
- Generate strong secrets with `openssl rand -base64 48`.
# work-heart
