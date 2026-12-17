# WorkHeart — M0 Foundation Plan

**Status:** signed off 22 November 2026 · **Date:** 22 November 2026 · **Source:** [PRD v2.0](PRD.md) §11
**Stack decision:** MongoDB 7 + Express 5 + Next 16 (see §1 — this overrides PRD §6.1).
**Decisions D1–D5:** answered 22 November 2026 — Atlas, database-per-tenant accepted, integer kobo,
uuid v7, audit in M0. See §8.

M0 exists to make every later milestone safe. It builds no HR features. Its job is to make it
*impossible* for a later module to leak one tenant's data to another or show salary to the wrong
role — and to prove that with tests before any business logic exists.

Exit criteria (from PRD §11, adapted in §7.1): generated RBAC matrix tests pass; two-tenant
isolation tests pass; the app shell renders correctly for every role at 390 px and 1280 px.

---

## 1. Stack, as decided

| Layer | Choice | Note |
| --- | --- | --- |
| Web | Next.js 16 App Router, React 19, TypeScript, Tailwind v4 | matches PRD §6.1 |
| API | Express 5 in `apps/api`, base path `/api/v1` | **deviates:** PRD wants Next route handlers |
| Database | MongoDB 7 on **Atlas** (replica set + Vector Search) | **deviates:** PRD wants Postgres + RLS |
| ODM | Mongoose 9 | replaces Drizzle/Prisma |
| Auth | argon2id, TOTP, JWT access + rotating refresh in httpOnly cookies | matches PRD §3.2 |
| Jobs | `agenda` (Mongo-backed) | replaces pg-boss (§6.4) |
| Files | S3-compatible, keys `{tenant}/{user}/{category}/{uuid}` | matches §6.5 |
| AI retrieval | Atlas Vector Search | replaces pgvector — **M5, Atlas locks us in** |

**What the deviation costs.** PRD §6.3's third enforcement layer — row-level security — does not
exist in MongoDB. Section 2 below replaces it with a different third layer. Everything else in the
PRD can be honoured; the difference is that the guarantee moves from "the database refuses" to
"no code path can reach the data unmetered". That is a weaker guarantee, and M0's isolation tests are
the compensation.

---

## 2. Replacing row-level security

### 2.1 Isolation: one database per tenant

Each tenant gets its own database, `wh_<tenant_slug>`. A platform database `wh_platform` holds the
tenant registry (slug, name, status, connection metadata, settings) and nothing else.

```text
wh_platform          tenants, slug registry
wh_brightfield       users, requests, tasks, notices, ...   ← impossible to read from another tenant
wh_acme              users, requests, tasks, notices, ...
wh_shared_restricted employee_compensation, payroll_items, payslips
wh_audit             audit_logs (time-series, append-only)
```

- Tenant resolution: subdomain → slug → registry lookup → connection. PRD §6.3.1 is unchanged,
  including the `X-Tenant-ID` mismatch → 403 rule.
- Models are registered **per connection**, cached in an LRU of max 50 tenant connections. Idle
  connections close after 10 minutes. This is the one part of M0 that must be load-tested before
  we commit to the pattern (500 tenants × open connections is the failure mode).
- Why not shared collections with a mandatory `tenantId`? Because every query in every future
  module becomes a chance to forget the filter, and the PRD's top listed risk is exactly that
  (§13.1). Physical separation makes the class of bug impossible rather than unlikely.

### 2.2 Three Mongo users, not three Postgres roles

Mongo users are cluster-level with per-database grants. We use that to reproduce the *effects* of
RLS on the two datasets the PRD cares about most.

| Connection | User | Grants | Used by |
| --- | --- | --- | --- |
| `MONGO_URI` | `wh_app` | readWrite on `wh_*` tenant DBs + `wh_platform`; **no** access to restricted or audit | everything except payroll |
| `MONGO_URI_RESTRICTED` | `wh_app_restricted` | readWrite on `wh_shared_restricted` only | payroll, payouts, compensation |
| `MONGO_URI_AUDIT` | `wh_app_audit` | `insert` + `find` on `wh_audit`, **never** update/remove | audit writer and viewer |

Consequences worth stating plainly:

- A request handled without the restricted connection **cannot** read salary, even if a bug passes
  the wrong IDs. RBAC-04 is enforced by the database credentials, not by a service check.
- The audit log is immutable at the user level — the closest Mongo equivalent of
  `REVOKE UPDATE, DELETE ON audit_logs`. `audit_logs` is also a **time-series collection**, which
  rejects updates and deletes by design, so immutability has two independent guarantees.

### 2.3 The third layer: a guarded repository, and no other way in

`packages/db` exposes exactly one way to touch data:

```ts
const users = repo(ctx, 'users');        // ctx = { tenantDb, userId, permissions, restricted? }
users.find({ lineManagerId: actor.id })  // tenantId is already in the connection; no filter to forget
users.insert({ ... })                    // createdAt/updatedAt set by the plugin
```

- `ctx` is built by `withTenant(req)` middleware and is a required first argument. There is no
  ambient/singleton model to import.
- The repository applies: soft-delete filter, timestamps, sane defaults, and a `.restricted()`
  accessor that throws unless the context was opened with the restricted connection.
- Enforced mechanically: an ESLint rule bans `mongoose.model()` and direct `Model.` usage outside
  `packages/db`. A PR that imports a model into a feature module fails CI.

### 2.4 Document validators replace CHECK constraints

Every collection gets a `$jsonSchema` validator at create time (generated from its zod schema, so
there is one source of truth):

```js
db.createCollection('requests', {
  validator: { $jsonSchema: {
    bsonType: 'object',
    required: ['type', 'requesterId', 'status'],
    properties: {
      type:   { enum: ['LEAVE','EXPENSE','EQUIPMENT','ATTENDANCE','SALARY_ADJUSTMENT'] },
      status: { enum: ['DRAFT','PENDING','APPROVED','REJECTED','CANCELLED','PAID'] },
      amountKobo: { bsonType: 'number', multipleOf: 1, minimum: 0 },
    },
  }},
  validationLevel: 'strict',
});
```

`multipleOf: 1` is how "integer kobo only" is enforced at the storage layer. `paidBy !== payeeId`
(PRD §7.2) cannot be expressed in `$jsonSchema`; it becomes a Mongoose `pre('validate')` hook **and**
an RBAC-08 test at the service level. That is a real downgrade from a database `CHECK` — recorded in
§10 as accepted risk R2.

### 2.5 Transactions

PRD rules that must be atomic (FR-ONB-06 provisioning, payroll state transitions, payout batches)
need MongoDB multi-document transactions, which need a replica set. Atlas provides one on every
tier, including the free tier, so development and production behave the same. `docker-compose.yml`
keeps a single-node replica set (`--replSet rs0` + init) as an offline fallback for working without
network access; the default dev connection string points at Atlas. Without this, M4 is blocked.

---

## 3. Target repository layout

Adapted from PRD §6.2 to a separate API app.

```text
workHeart/
├── apps/
│   ├── web/                       Next.js — routes from PRD §5
│   │   ├── src/app/(auth)/        sign in, forgot, invite accept
│   │   ├── src/app/(app)/         authenticated shell: home, calendar, requests,
│   │   │                          tasks, team, people, notices, payroll, payouts,
│   │   │                          assistant, profile
│   │   ├── src/app/(setup)/       onboarding and import wizard
│   │   └── src/features/<feature>/
│   └── api/
│       └── src/
│           ├── modules/<feature>/  routes → controller → service (+ .test.ts)
│           ├── middleware/         authenticate, authorize(permission), withTenant,
│           │                       idempotency, rateLimit, errorHandler, audit
│           ├── routes/             mounts every module under /api/v1
│           └── jobs/               agenda definitions (PRD §6.4 catalog)
├── packages/
│   ├── db/          connection pool, tenant registry, repo(), plugins, validators,
│   │                migrations (multi-tenant runner), seeds
│   ├── rbac/        roles, permissions, can(), scope helpers, ROUTE_PERMISSIONS,
│   │                matrix tests
│   ├── payroll/     pure integer-kobo functions + golden tests (PRD §4.5.3)
│   ├── approvals/   routing engine, state machines (PRD Appendix B)
│   ├── shared/      types + zod schemas (kept from the scaffold)
│   ├── ui/          design tokens + components (PRD §10.3)
│   ├── email/       templates (later milestones)
│   ├── ai/          gateway, retrieval, guardrails (M5)
│   └── config/      tsconfig, eslint, prettier presets
├── scripts/         seed, import fixtures, load tests
└── docs/            PRD.md, M0-PLAN.md, ADRs
```

`packages/rbac` and `packages/payroll` take no framework dependency, so their tests run in
milliseconds and cannot accidentally pass because of Express or Mongoose.

---

## 4. What M0 builds, package by package

### 4.1 `packages/rbac` — the authorisation core

- `Permission` union of the 25 codes in PRD §2.2; `Role` union of the 7 codes in §2.1.
- `ROLE_PERMISSIONS: Record<Role, Permission[]>` encoding the §2.3 matrix once, including the
  scope qualifiers (`○ direct reports`, `○ read`, `○ own only`).
- `can(actor, permission): boolean` and scoped helpers used by services:
  `canSeeUser(actor, target)`, `canSeeRequest(actor, request)`, `canSeeDocument(actor, doc)`.
- `ROUTE_PERMISSIONS`: every Express route → required permission. A generated test asserts that
  every route mounted in `apps/api/src/routes` has an entry, so **adding an endpoint without a
  matrix entry fails the build** (PRD §12.2.1).
- Tests: one per matrix cell, plus the RBAC-08 separation-of-duties cases.

### 4.2 `packages/db` — the data core

- Tenant registry + slug resolution; `X-Tenant-ID` mismatch → 403.
- Per-tenant connection pool with LRU eviction; `repo(ctx, collection)` factory.
- Plugins: timestamps (UTC `Date`), soft delete, uuid v7 `_id`.
- Validator generation from zod schemas; collection + index bootstrap that is idempotent.
- **Multi-tenant migration runner**: `migrate:up` applies ordered migrations to every tenant DB,
  and refuses to run a partially-applied migration. This is the piece that is genuinely harder than
  in Postgres; it needs a `_migrations` collection per DB and a dry-run mode.
- Seeds: `brightfield` tenant, 128 employees across the PRD Appendix D departments, leave types,
  thresholds, the §4.5.1 rule set, holidays, and the 13 Nov 2026 closure.

### 4.3 `apps/api` — shell only

- `authenticate` (cookie JWT → actor), `authorize(permission)`, `withTenant`, `errorHandler`
  (`{ error: { code, message, details } }`, PRD §8.1), `notFound` (404 for things you may not
  know exist), rate limits (100/min per user; stricter on auth).
- Audit middleware writing the §6.6 events that M0 can produce (sign-in, role grant, setting change).
- No business modules. `/api/v1/health` plus `/api/v1/me` returning the actor's permissions and nav.

### 4.4 `apps/web` — shell and tokens

- Design tokens from PRD §10.2 as Tailwind v4 `@theme` variables: teal `#0F766E`, ink `#111827`,
  line `#E5E7EB`, page `#F6F7F9`, plus the status tints (remote, leave, danger, notice, celebrate,
  upload). Inter with Arial fallback. Radii 12 / 14–20 / 24 / 999. 4 px grid.
- Responsive shell from §5.1: bottom tab bar below 768 px, 248 px sidebar above, role-aware
  navigation from the §5.2 table, driven by the permissions `/me` returns.
- Replace the current indigo/Geist shell; delete the `recruitment` route and module (PRD §1.4
  non-goal) and the placeholder `performance`/`documents`/`leave`/`attendance`/`payroll` routes
  that do not correspond to a PRD screen. PRD §5.3 is the authoritative route list.

### 4.5 Infra

- **Atlas cluster** (D1): one project for dev, a separate one for CI/prod later. The three database
  users in §2.2 are provisioned in Atlas → Database Access, with roles scoped by database-name
  pattern so a new tenant database needs no new user.
- `docker-compose.yml`: offline fallback only — single-node replica set plus the same three users
  from an init script, so the isolation suite behaves identically without network access.
- CI: typecheck, lint, unit tests, matrix tests, isolation tests, `pnpm format:check`.
- Migration + seed run in CI against a throwaway replica set (ephemeral Atlas project, or the
  compose fallback service).
- Migration + seed run in CI against a throwaway replica set.

---

## 5. Data model: PRD §7 → Mongo

`_id` is a **uuid v7 string** everywhere (not ObjectId): keeps PRD identifiers, sorts by time,
and avoids ObjectId casting bugs at the API boundary.

| Postgres (PRD) | Mongo | Note |
| --- | --- | --- |
| `uuid pk` | `_id: string` (uuid v7) | generated in `packages/db` |
| `timestamptz` | BSON `Date` | always UTC; render in tenant tz |
| `bigint` kobo | `number`, integer, `multipleOf: 1` | JS integers are exact to 2^53; never divide until render |
| `text` + `CHECK` | `$jsonSchema` `enum` | generated from zod |
| `citext` | lowercased field + unique index, collation `en`, strength 2 | per-DB, so `unique(email)` is already tenant-scoped |
| `jsonb` | embedded subdocument | `settings`, `rules`, `emergency_contact`, report `body` |
| `text[]` | `[string]` | `allowed_ip_cidrs`, `role_tags` |
| `bytea` (encrypted) | BSON `Binary` | `mfa_secret_enc`, `account_number_enc`, `rsa_pin_enc` |
| `numeric(4,1)` working days | `number`, `multipleOf: 0.5` | half days per §4.2 |
| `PARTITION BY RANGE (created_at)` | time-series collection | `audit_logs`, immutable by design |
| `vector(1536)` + hnsw | `[number]` + Atlas Vector Search index | M5 |

Tables from §7.1–§7.5 become one collection each, unchanged in shape. Two exceptions to decide in
§10: `employee_compensation` and `payroll_items` live in `wh_shared_restricted`, so they need
`tenantId` even though tenant DBs would make it redundant.

---

## 6. What M0 does **not** do

No sign-up, no auth flows (M1), no clock-in, no requests, no tasks, no notices, no payroll, no AI,
no file uploads. M0 ships a shell, a permission system, a data layer, seeds and tests. If a screen
in M0 shows real data it is only `/me` and the seeded directory count.

---

## 7. Sequenced tasks

Each row is one mergeable PR. Order matters: later rows depend on earlier ones.

| # | Task | Proves |
| --- | --- | --- |
| 1 | Atlas project + three database users + local compose fallback + `DATABASE_URL` wiring | transactions work and credential isolation exists |
| 2 | `packages/config`: shared tsconfig/eslint/prettier; ESLint rule banning model imports outside `packages/db` | the boundary is mechanical, not a convention |
| 3 | `packages/rbac`: permissions, roles, matrix, `can()`, scope helpers | 155-cell matrix tests pass |
| 4 | `packages/db`: tenant registry, connection pool, `repo()`, plugins, uuid v7 | two tenant DBs can be created and opened |
| 5 | Validator + index bootstrap generated from zod; `_migrations` runner with dry-run | migrations are idempotent across tenants |
| 6 | `audit_logs` time-series + insert-only user + audit middleware | an update attempt is rejected by the server |
| 7 | `apps/api` shell: `authenticate`, `authorize`, `withTenant`, error envelope, rate limits, `/me` | a request without a permission is refused with 403 |
| 8 | `ROUTE_PERMISSIONS` manifest + generated route-coverage test | an unlisted route fails CI |
| 9 | Seeds: brightfield, 128 employees, departments, leave types, thresholds, rule set, calendar | seed is reproducible in CI |
| 10 | `packages/ui` tokens + primitives from §10.3 | tokens render in light mode at both breakpoints |
| 11 | Web shell: role-aware nav (§5.2), bottom tabs < 768 px, 248 px sidebar | shell renders for all 7 roles at 390 and 1280 |
| 12 | Delete non-PRD routes (`recruitment`, `performance`, `documents`, `leave`, `attendance`, `payroll` placeholders) and align the route list to §5.3 | route inventory matches the PRD |
| 13 | Isolation + matrix + scope test suites wired into CI | the M0 exit gate |

### 7.1 Exit criteria

1. `pnpm test` runs the matrix suite (≥155 assertions), isolation suite, and route-coverage suite.
2. Isolation: with two seeded tenants, every M0 endpoint replayed from tenant A's session against
   tenant B's ids returns 404 or 403. A direct `wh_app` connection attempting to read the audit
   database is refused by the server.
3. A route added without a `ROUTE_PERMISSIONS` entry fails CI.
4. The shell renders for `employee`, `line_manager`, `finance_officer`, `cfo`, `hr_manager`, `ceo`
   and `super_admin` at 390 px and 1280 px, with the navigation in §5.2.
5. `pnpm migrate:up --dry-run` is clean on a fresh replica set, and re-running it changes nothing.

---

## 8. Decisions — settled 22 November 2026

| # | Decision | Answer | Consequence |
| --- | --- | --- | --- |
| D1 | **Hosting** | **Atlas from day one**, dev and prod | Vector Search available at M5; compose kept as offline fallback |
| D2 | **Isolation** | **Database-per-tenant accepted** | §2 stands; task 4 load-tests 500 tenants |
| D3 | **Money** | **Integer kobo as `number`** | all schemas `multipleOf: 1`; display divides by 100 |
| D4 | **Identifiers** | **uuid v7 strings** | uuid v7 generated in `packages/db`; no ObjectId at any boundary |
| D5 | **Audit in M0** | **In scope**: sign-in, permission grant, setting change | task 6 ships in M0 |

D5's scope is the three event types that can actually occur before M2. Every M2+ module adds its own
event types to the same collection; the collection and the insert-only user do not change.

## 9. Accepted risks

| # | Risk | Impact | Mitigation |
| --- | --- | --- | --- |
| R1 | No RLS: isolation depends on the repository being the only data path | Cross-tenant leak | Physical DB separation + ESLint ban + isolation suite + code review checklist |
| R2 | `paidBy <> payeeId` cannot be a database `CHECK` | Separation-of-duties bug | Service assertion + RBAC-08 test in every payout path |
| R3 | Per-tenant connections do not scale linearly | Outage at high tenant count | LRU cap, idle close, load test in task 4; fallback is shared collections |
| R4 | Multi-tenant migrations can half-apply | Schema drift between tenants | `_migrations` per DB, dry-run, CI run on a fresh cluster |
| R5 | ~~Atlas Vector Search is a managed-only feature~~ | closed by D1 | Atlas chosen, so no lock-in to avoid |
