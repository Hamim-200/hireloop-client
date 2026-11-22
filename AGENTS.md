<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# HireLoop client

Next 16 App Router + React 19 + Tailwind 4. Sibling backend repo: `../hireloop-server` (Express 5, port 5000) — a separate package, not a workspace. Both apps hardcode the same MongoDB database `hireloopdb`, so data written here (e.g. via auth) is visible there.

## Commands

- `npm run dev` / `build` / `start`
- Verify with `npm run lint` `npm run typecheck` `npm run build` — there is no test framework
- `npm run format` (Prettier, ts/tsx only). House style: no semicolons, double quotes, 80 cols, LF line endings

## Gotchas

- shadcn here is the `base-nova` style: primitives are **Base UI** (`@base-ui/react/*`), not Radix — use `render={<Link href="/" />}`, never `asChild`
- Add components with `npx shadcn add <name>` → lands in `components/ui`. `cn` is the `cn` npm package (re-exported by `lib/utils.ts`)
- Tailwind 4 is CSS-first: theme tokens live in `app/globals.css`; there is no `tailwind.config`
- Route typo: `app/dashboard/recrutier/` serves URL `/dashboard/recrutier` (misspelled folder — keep new links/code consistent with it)
- Components live in two places: `components/` (shared + shadcn) and `app/components/` (dashboard-only, e.g. `DashboardSidebar`)

## Auth (better-auth)

- Server config: `lib/auth.ts` (better-auth + Mongo adapter), handled by `app/api/auth/[...all]/route.ts`. Browser client: `lib/auth-client.ts`
- To add user fields, declare `user.additionalFields` in `lib/auth.ts`; client types infer them via `inferAdditionalFields<typeof auth>()`
- Roles: `seeker` (default) | `recruiter` | `admin`, supplied on sign-up

## Env

`.env` is gitignored but present; it must define `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_DB_URI`. `lib/auth.ts` also reads `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, which are **not** in `.env` — Google sign-in is not functional locally until you add them.
