# @workheart/web

Next.js 16 App Router frontend — React 19, TypeScript, Tailwind CSS v4, React Query, Zustand.

```
src/
  app/
    (auth)/          login & password routes — no app shell
    (dashboard)/     sidebar + topbar shell, one folder per module
    layout.tsx       fonts, providers, global CSS
  components/
    ui/              primitives (button, card, page-header)
    layout/          sidebar, topbar
  features/          feature code: api.ts, hooks/, components/
  lib/               api client, utils
  providers/         QueryProvider
  stores/            Zustand (UI state only)
  hooks/             cross-feature hooks
```

## Rules

- Feature code lives in `src/features/<feature>/`. A feature imports from `components/ui`, `lib`, `hooks` and `@workheart/shared` — never from another feature.
- Server data through React Query hooks in `features/<feature>/hooks`. Zustand only for UI state.
- All HTTP goes through `apiFetch` / `apiFetchFull` in `src/lib/api.ts` so auth cookies, envelopes and error shapes are handled in one place.
- Forms validate with the same zod schema the API uses, imported from `@workheart/shared`.
- Add a route by creating `src/app/(dashboard)/<module>/page.tsx`; keep `page.tsx` a thin server component that renders a client view from `features/`.

## Scripts

```bash
pnpm --filter @workheart/web dev
pnpm --filter @workheart/web build
pnpm --filter @workheart/web typecheck
pnpm --filter @workheart/web lint
```
