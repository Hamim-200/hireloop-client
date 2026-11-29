# HireLoop — Client

A job board and hiring platform built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 4** and **better-auth**, talking to a separate Express + MongoDB API.

HireLoop has three kinds of accounts — **seekers** who apply for jobs, **recruiters** who post them, and **admins** who moderate the platform. Each role gets its own dashboard, and the whole UI is a hand-built dark design system.

> **Live demo:** <https://hireloop-client-blue.vercel.app/>

---

## Table of contents

1. [What this repository is](#1-what-this-repository-is)
2. [Live demo](#2-live-demo)
3. [Feature tour](#3-feature-tour)
4. [Tech stack](#4-tech-stack)
5. [How the pieces fit together](#5-how-the-pieces-fit-together)
6. [Project structure](#6-project-structure)
7. [Prerequisites](#7-prerequisites)
8. [Step-by-step local setup](#8-step-by-step-local-setup)
9. [Environment variables](#9-environment-variables)
10. [Available scripts](#10-available-scripts)
11. [Authentication, roles and sessions](#11-authentication-roles-and-sessions)
12. [Data flow and the Express API](#12-data-flow-and-the-express-api)
13. [Plans, limits and Stripe checkout](#13-plans-limits-and-stripe-checkout)
14. [Route reference](#14-route-reference)
15. [Design system](#15-design-system)
16. [Code style and conventions](#16-code-style-and-conventions)
17. [Deploying to Vercel](#17-deploying-to-vercel)
18. [Troubleshooting](#18-troubleshooting)
19. [Known limitations](#19-known-limitations)

---

## 1. What this repository is

This repo is **only the HireLoop front end** (the "client"). It contains:

- every page a visitor sees (landing, job board, job details, pricing, auth, checkout),
- the three role dashboards (seeker, recruiter, admin),
- the authentication server routes (`/api/auth/*`) powered by better-auth,
- the Stripe checkout API routes,
- the shared UI kit, types, formatters and data-access helpers.

It does **not** contain the REST API. Job, application, user-role and payment endpoints live in a **separate sibling repository** (`../hireloop-server`, an Express 5 app on port `5000`).

Both apps are configured against the **same MongoDB database** (`hireloopdb`), so a user created here is immediately visible to the API — and a job posted through the API shows up here.

---

## 2. Live demo

| Environment | URL |
| --- | --- |
| Production (Vercel) | <https://hireloop-client-blue.vercel.app/> |
| Local client | <http://localhost:3000> |
| Local API (separate repo) | <http://localhost:5000> |

To try the app, open the live link and create an account:

- choose **Seeker** to browse jobs, save them and apply,
- choose **Recruiter** to create a company profile and post jobs.

**Admin accounts cannot be created through the sign-up form.** The sign-up endpoint explicitly rejects `role: "admin"`; the admin account is provisioned directly in the database (see [Provisioning an admin](#provisioning-an-admin)).

---

## 3. Feature tour

### Public / signed-out visitors

| Feature | Where |
| --- | --- |
| Marketing landing page with hero, stats and "how it works" | `/` |
| Job board with keyword search, filters and paginated cards | `/browse-jobs` |
| Full job detail page (description, requirements, company card, apply button) | `/browse-jobs/[id]` |
| Pricing page for the Pro plan | `/pricing` |
| Company / about page | `/company` |
| Email + password sign-up and sign-in | `/sign-up`, `/sign-in` |
| "You don't have access" page for wrong-role visits | `/unauthorized` |

### Seeker (`role: "seeker"`)

| Feature | Where |
| --- | --- |
| Dashboard home: application count, open roles, plan, profile status + quick actions | `/dashboard/seeker` |
| Apply to a job (one application per job, blocked after the free limit) | `/browse-jobs/[id]` |
| Track applications with status pills, Active/Archived tabs and "Export PDF" (browser print) | `/dashboard/seeker/applications` |
| Saved jobs (bookmarks stored in `localStorage`) | `/dashboard/seeker/saved-jobs` |
| Billing: current plan, application usage meter, upgrade button | `/dashboard/seeker/billing` |
| Settings: change display name, view email / role / join date | `/dashboard/seeker/settings` |

Free seekers may submit **2 applications**; Pro seekers are unlimited.

### Recruiter (`role: "recruiter"`)

| Feature | Where |
| --- | --- |
| Dashboard home: job count, application count, remaining post allowance, quick actions | `/dashboard/recrutier` (note the intentional spelling) |
| Company profile summary derived from their job posts | `/dashboard/recruiter/my-company` |
| Manage jobs table with edit / view / delete / applicants actions | `/dashboard/recruiter/jobs` |
| Create a job post (multi-section form) | `/dashboard/recruiter/jobs/new` |
| Edit an existing post (owner-only) | `/dashboard/recruiter/jobs/[id]/edit` |
| Review applicants for one job and change their status | `/dashboard/recruiter/jobs/[id]/applications` |
| All applicants across every owned job | `/dashboard/recruiter/applications` |
| Settings | `/dashboard/recruiter/settings` |

Free recruiters may publish **3 job posts**; Pro recruiters are unlimited.

> **URL quirk:** the recruiter dashboard home lives in `app/dashboard/recrutier/` (misspelled folder), so its URL is `/dashboard/recrutier`. The correctly spelled `/dashboard/recruiter` is a redirect alias. Keep new links pointing at `/dashboard/recrutier` when you mean the home page.

### Admin (`role: "admin"`)

| Feature | Where |
| --- | --- |
| Dashboard home: total users, recruiters, jobs, applications, suspended accounts | `/dashboard/admin` |
| User management: search, role changes, CSV export, suspended-account flags | `/dashboard/admin/users` |
| Companies overview (aggregated from job posts) | `/dashboard/admin/companies` |
| All job listings | `/dashboard/admin/jobs` |
| Payments received through Stripe | `/dashboard/admin/payments` |
| Settings | `/dashboard/admin/settings` |

### Cross-cutting

- **Role-aware sign-in:** after signing in, you are sent to the dashboard that matches your role (`lib/dashboard-home.ts`). A `?redirectTo=` query parameter takes priority, so "Apply Now" can bounce a signed-out visitor back to the job they were viewing.
- **Route guards:** dashboard data pages call `requireRole(...)` on the server, so opening another role's page redirects to `/unauthorized`.
- **Page titles:** `components/layout/route-title.tsx` sets a friendly title on every route — `HireLoop | Dashboard`, `HireLoop | Pricing`, `HireLoop | Job Details` — never the raw path.
- **Dark sidebar everywhere:** the dashboard sidebar tokens are pinned to the dark palette in `app/globals.css`, and the dashboard is scoped with `className="dark"`, so the navigation stays readable in any theme.

---

## 4. Tech stack

| Layer | Choice | Version |
| --- | --- | --- |
| Framework | Next.js (App Router, Turbopack) | 16.4.6 |
| UI runtime | React / React DOM | 19.3.1 |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS (CSS-first, no `tailwind.config`) | 4.x |
| Component kit | shadcn — **`base-nova`** style on **Base UI** primitives | shadcn 4.23 |
| Icons | lucide-react | 1.72 |
| Auth | better-auth + MongoDB adapter | 1.7 |
| Database | MongoDB Node driver | 7.9 |
| Payments | Stripe server SDK + Stripe.js | 23.2 / 10.3 |
| Theming | next-themes (dark by default) | 0.4.6 |
| Animation helpers | tw-animate-css | 1.4 |
| Lint / format | ESLint 9 (`eslint-config-next`) + Prettier 3 | — |

Two important notes:

1. **shadcn here uses Base UI, not Radix.** Use the `render` prop (`render={<Link href="/" />}`) instead of `asChild`.
2. **Tailwind 4 is CSS-first.** Design tokens live in `app/globals.css` under `@theme inline` / `:root` / `.dark`; there is no `tailwind.config.js`.

---

## 5. How the pieces fit together

```
┌──────────────────────────────┐        ┌──────────────────────────────┐
│  Browser (React 19 client)   │        │  Next.js server              │
│                              │        │  (RSC + server actions)      │
│  pages, forms, toasts        │◄──────►│  requireRole(), authFetch()  │
└──────────────┬───────────────┘        └───────────┬──────────────────┘
               │                                    │
               │ /api/auth/* (better-auth)          │ Bearer <session token>
               │ /api/checkout_sessions             │
               ▼                                    ▼
┌──────────────────────────────┐        ┌──────────────────────────────┐
│  better-auth route handler   │        │  Express API (:5000)         │
│  app/api/auth/[...all]       │        │  ../hireloop-server          │
└──────────────┬───────────────┘        └───────────┬──────────────────┘
               │                                    │
               └──────────────┬─────────────────────┘
                              ▼
                   ┌────────────────────────┐
                   │  MongoDB               │
                   │  database: hireloopdb  │
                   │  user, session,        │
                   │  account, jobs,        │
                   │  applications,         │
                   │  payments              │
                   └────────────────────────┘
```

Key ideas:

- **better-auth owns identity.** It stores `user`, `session` and `account` documents in MongoDB and exposes them at `/api/auth/[...all]`.
- **The API never trusts the browser.** Server components and server actions read the session token and forward it as `Authorization: Bearer <token>`; the Express API resolves the user (and therefore the role and ownership) from that token.
- **Mutations are server actions.** Files marked `"use server"` in `lib/actions/` and `lib/api/` are the only place that talks to the API for writes.
- **The client also reads a few things directly.** Admin user/payment tables read MongoDB through a server-only pooled client (`lib/db.ts`), because better-auth's admin plugin would otherwise shadow the custom `role` field.

---

## 6. Project structure

```
hireloop-client/
├─ app/
│  ├─ layout.tsx                  Root layout: fonts, ThemeProvider, navbar, RouteTitle, Toaster
│  ├─ globals.css                 Tailwind 4 import, design tokens, dark sidebar pin, brand utilities
│  ├─ icon.svg                    Favicon
│  ├─ page.tsx                    Landing page
│  ├─ (auth)/                     Auth route group: centered card + logo shell
│  │  ├─ layout.tsx
│  │  ├─ sign-in/page.tsx
│  │  └─ sign-up/page.tsx
│  ├─ browse-jobs/                Job board + job details
│  │  ├─ page.tsx
│  │  ├─ _components/             Search bar, filter panel
│  │  └─ [id]/                    Job detail page + cards
│  ├─ company/page.tsx
│  ├─ pricing/page.tsx
│  ├─ payment/page.tsx            Static payment/plan info page
│  ├─ checkout/                   Stripe checkout UI
│  │  ├─ page.tsx
│  │  ├─ _components/pay-button.tsx
│  │  └─ success/                 Post-payment verification screen
│  ├─ unauthorized/page.tsx
│  ├─ api/
│  │  ├─ auth/[...all]/route.ts           better-auth handler
│  │  └─ checkout_sessions/
│  │     ├─ route.ts                      Create a Stripe Checkout Session
│  │     └─ verify/route.ts               Verify a session and grant Pro
│  ├─ components/                 Dashboard-only components
│  │  ├─ DashboardSidebar.tsx
│  │  ├─ DashboardUserCard.tsx
│  │  ├─ JobCard.tsx
│  │  ├─ JobForm.tsx
│  │  ├─ ViewJobDialog.tsx
│  │  └─ DeleteJobDialog.tsx
│  └─ dashboard/
│     ├─ layout.tsx               Auth-aware shell: dark SidebarProvider + sticky top bar
│     ├─ _components/             Account settings and other shared dashboard pieces
│     ├─ seeker/                  Dashboard, applications, saved-jobs, billing, settings
│     ├─ recruiter/               Jobs CRUD, applications, my-company, settings (+ alias page)
│     ├─ recrutier/               Recruiter dashboard home (intentionally misspelled URL)
│     └─ admin/                   Dashboard, users, companies, jobs, payments, settings
├─ components/
│  ├─ auth/                       Auth form
│  ├─ dashboard/page-shell.tsx    PageContainer, PageHeader, StatCard, QuickActionCard, SectionCard
│  ├─ home/                       Landing hero + how-it-works
│  ├─ layout/                     Navbar, RouteTitle
│  ├─ shared/                     Pills, status select, role select, filter checklist
│  ├─ ui/                         shadcn components (Base UI primitives)
│  ├─ theme-provider.tsx
│  └─ site-navbar.tsx
├─ hooks/
│  └─ use-mobile.ts
├─ lib/
│  ├─ auth.ts                     better-auth server config (roles, hooks, Mongo adapter)
│  ├─ auth-client.ts              Browser auth client
│  ├─ core/server.ts              getSession / getToken / authFetch / protectedMutation / requireRole
│  ├─ dashboard.ts                Re-export shim for the helpers above
│  ├─ dashboard-home.ts           role → dashboard path
│  ├─ db.ts                       Server-only pooled MongoDB client (database `hireloopdb`)
│  ├─ plans.ts                    FREE_APPLICATION_LIMIT, FREE_JOB_LIMIT, PRO_PLAN
│  ├─ premium.ts                  Grant / repair Pro after Stripe payment
│  ├─ stripe.ts                   Lazily-created Stripe client
│  ├─ companies.ts                Derive company summaries from job posts
│  ├─ formatters.ts               Salary, date, relative-time helpers
│  ├─ saved-jobs.ts               localStorage bookmark store
│  ├─ actions/                    Server actions: jobs CRUD, user role updates
│  ├─ api/                        Data access: jobs, applications, users, payments, premium
│  └─ types/                      jobs.ts, applications.ts, user.ts
├─ public/                        logo, hero image, earth map, .gitkeep
├─ .env.example                   Copy to `.env`
├─ components.json                shadcn config (`base-nova`, Base UI, lucide)
├─ next.config.ts                 Empty Next config
├─ eslint.config.mjs              ESLint flat config
├─ .prettierrc                    Prettier: no semicolons, double quotes, 80 cols, LF
└─ tsconfig.json                  `@/*` → project root
```

---

## 7. Prerequisites

Install these before you start:

| Tool | Version | Why |
| --- | --- | --- |
| **Node.js** | 20.9+ (22 LTS recommended) | Next.js 16 requires it |
| **npm** | 10+ | Ships with Node |
| **Git** | any recent | Clone the repos |
| **MongoDB** | 6+ — local server **or** an Atlas connection string | Stores users, jobs, applications, payments |
| **Express API** | the sibling `../hireloop-server` repo | Every job/application call goes through it |
| **Stripe account** | test mode is fine | Only needed to test upgrades |

> On Windows PowerShell, run npm as `npm.cmd` if your execution policy blocks `npm.ps1`.

---

## 8. Step-by-step local setup

### Step 1 — Clone the two repositories side by side

The client expects the API to be a **sibling folder**, but any URL works as long as `NEXT_PUBLIC_API_BASE_URL` points at it.

```bash
git clone <client-repo-url> hireloop-client
git clone <server-repo-url> hireloop-server
```

Result:

```
HIRE-LOOP/
├─ hireloop-client/
└─ hireloop-server/
```

### Step 2 — Install client dependencies

```bash
cd hireloop-client
npm install
```

### Step 3 — Create your `.env`

```bash
cp .env.example .env
```

Then fill in the values (see the [environment table](#9-environment-variables)). The three that are mandatory to boot:

```env
BETTER_AUTH_SECRET=<random 32+ chars>
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_DB_URI=mongodb://127.0.0.1:27017/hireloopdb
```

Generate a secret with:

```bash
# macOS / Linux
openssl rand -base64 32

# Windows PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Max 256 }))
```

### Step 4 — Make sure MongoDB is running

Local install:

```bash
mongod --dbpath ./data
```

Or use MongoDB Atlas and paste the `mongodb+srv://…` URI into `BETTER_AUTH_DB_URI`. The database name is hardcoded to **`hireloopdb`** in `lib/db.ts`, so you do not need to add it to the URI (adding it is harmless).

### Step 5 — Start the Express API

In the sibling repo:

```bash
cd ../hireloop-server
npm install
npm run dev        # or: node index.js
```

It should listen on **<http://localhost:5000>**. Confirm with:

```bash
curl http://localhost:5000/jobs
```

### Step 6 — Start the client

```bash
cd ../hireloop-client
npm run dev
```

Open **<http://localhost:3000>**.

### Step 7 — Create your first accounts

1. Go to `/sign-up`.
2. Register once as a **Seeker** and once as a **Recruiter** (use two different emails).
3. Sign in — you are redirected to the matching dashboard automatically.
4. As a recruiter, post a job; as a seeker, browse to `/browse-jobs` and apply.

### Step 8 — (Optional) Provision an admin

See [Provisioning an admin](#provisioning-an-admin).

### Step 9 — Verify your setup

```bash
npm run lint
npm run typecheck
npm run build
```

All three should exit with code `0`. Then `npm start` serves the production build on port `3000`.

---

## 9. Environment variables

Copy `.env.example` → `.env`. `.env` is gitignored; never commit real secrets.

| Variable | Required | Example | Purpose |
| --- | --- | --- | --- |
| `BETTER_AUTH_SECRET` | **Yes** | random 32+ chars | Signs session cookies/tokens |
| `BETTER_AUTH_URL` | **Yes** | `http://localhost:3000` | Public origin of this app; used as the auth `baseURL` and a trusted origin |
| `BETTER_AUTH_DB_URI` | **Yes** | `mongodb://127.0.0.1:27017/hireloopdb` | MongoDB connection string. Missing → the app throws on boot (`lib/db.ts`) |
| `BETTER_AUTH_TRUSTED_ORIGINS` | No | `http://localhost:3000,http://127.0.0.1:3000` | Extra comma-separated origins allowed to call better-auth (LAN IP, deployed domain) |
| `NEXT_PUBLIC_API_BASE_URL` | **Yes** | `http://localhost:5000` | Base URL of the Express API. Must be reachable from **both** the server and the browser |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | For payments | `pk_test_…` | Stripe.js publishable key |
| `STRIPE_SECRET_KEY` | For payments | `sk_test_…` | Server-side Stripe key used to create/verify Checkout Sessions |
| `STRIPE_PRICE_ID` | No | `price_…` | Optional dashboard Price ID; the inline `$20` price is used when unset |
| `GOOGLE_CLIENT_ID` | No | — | Enables Google sign-in **only if both Google vars are set** |
| `GOOGLE_CLIENT_SECRET` | No | — | See above |

Notes:

- `BETTER_AUTH_URL` is normalised in `lib/auth.ts` (comments and trailing slashes stripped), and `localhost`, `127.0.0.1` and `192.168.*.*` on port 3000 are trusted by default so the app works however you open it.
- `NEXT_PUBLIC_*` values are inlined into the browser bundle. Never put a secret behind that prefix.
- If Stripe keys are absent, everything still works except the upgrade flow; checkout returns "Payments are not configured".

---

## 10. Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server on <http://localhost:3000> with hot reload |
| `npm run build` | Production build (Turbopack) + TypeScript check |
| `npm start` | Serve the production build (run `build` first) |
| `npm run lint` | ESLint (Next core-web-vitals + TypeScript rules) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run format` | Prettier over every `.ts` / `.tsx` file |

There is **no test framework** in this project; `lint` + `typecheck` + `build` are the verification gates.

---

## 11. Authentication, roles and sessions

### Server configuration — `lib/auth.ts`

- **Email + password** is enabled.
- The Mongo adapter persists `user`, `session` and `account` documents in `hireloopdb`.
- Two custom user fields are declared:
  - `role`: `"seeker" | "recruiter" | "admin"`, **input allowed**, defaults to `seeker`.
  - `premium`: boolean, **input disabled**, defaults to `false` — only the payment code can set it, so a client can never grant itself Pro.
- A `databaseHooks.user.create.before` hook enforces the rules:
  - creating an `admin` through sign-up throws `FORBIDDEN`,
  - any role other than `recruiter` becomes `seeker`.
- Google is registered **only** when both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` exist; otherwise it is skipped silently.

### Browser client — `lib/auth-client.ts`

Used by the sign-in and sign-up forms. Types infer the extra `role` / `premium` fields via `inferAdditionalFields<typeof auth>()`.

### Route handler — `app/api/auth/[...all]/route.ts`

Mounts better-auth at `/api/auth/*`. The client never calls a custom login endpoint; it talks to this handler.

### Server-side guards — `lib/core/server.ts`

| Helper | Behaviour |
| --- | --- |
| `getSession()` | Returns the current better-auth session or `null` |
| `getToken()` | Returns the session token, or redirects to `/unauthorized` |
| `authFetch(url, init)` | GET with `Authorization: Bearer <token>`; `401/403` → `/unauthorized` |
| `protectedMutation(url, method, data)` | POST/PATCH/DELETE with the same token handling |
| `requireRole(role)` | Redirects to `/unauthorized` when signed out **or** when the role does not match |

`lib/dashboard.ts` re-exports these so older imports keep working.

### Role-aware landing

`lib/dashboard-home.ts` maps a role to its home:

```ts
recruiter → /dashboard/recrutier
admin     → /dashboard/admin
default   → /dashboard/seeker
```

Sign-in uses `?redirectTo=` when present, otherwise the role home. Sign-up uses the role chosen in the form.

### Provisioning an admin

Admin sign-up is blocked, so create the account out of band:

1. Sign up normally with the email you want to use as admin (it will be a `seeker`).
2. Flip the role in MongoDB:

```js
// mongosh
use hireloopdb
db.user.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

3. Sign out and sign in again — you land on `/dashboard/admin`.

Alternatively insert the user document directly, but using better-auth's sign-up first guarantees the password hash in `account` is correct.

### Rate limiting

better-auth rate-limits auth endpoints. Repeated failed sign-ins can return **HTTP 429**; wait about a minute before retrying.

---

## 12. Data flow and the Express API

### Public reads (no token)

`lib/api/jobs.ts` fetches job listings with `cache: "no-store"`:

- `GET {API}/jobs` — list, optional query string (`q=design&jobType=full-time`)
- `GET {API}/jobs/:id` — single job

Failures return `[]` / `null` instead of throwing, so the board degrades gracefully when the API is down.

### Authenticated calls (token forwarded)

| Helper | Endpoint | Used by |
| --- | --- | --- |
| `getMyJobs()` | `GET /jobs/mine` | Recruiter dashboard, Manage Jobs, Applications |
| `createJob(data)` | `POST /jobs` | Post a Job form (plan limit enforced by the API) |
| `updateJob(id, data)` | `PATCH /jobs/:id` | Edit Job form |
| `deleteJob(id)` | `DELETE /jobs/:id` | Delete dialog on Manage Jobs |
| `getApplications(query)` | `GET /applications` | Seeker applications, recruiter overview, per-job review |
| `getApplicationsCount(query)` | `GET /applications/count` | Seeker/admin dashboard stats |
| `createApplication(data)` | `POST /applications` | "Apply Now" (free-limit enforced by the API) |
| `updateApplication(id, patch)` | `PATCH /applications/:id` | Status changes, archive/unarchive |
| `updateUserRole(id, role)` | `PATCH /users/:id/role` | Admin user table |
| `getUserPremiumById(id)` | `GET /users/:id/premium` | Apply gate / billing display |

The API scopes every response by the token's role:

- seekers only ever see their **own** applications,
- recruiters only see applications for **jobs they posted**,
- admins may filter freely.

Ownership is also checked in the UI: the edit and per-job application pages call `notFound()` when `job.recruiterId` is not the signed-in recruiter.

### Direct Mongo reads (server-only)

| Helper | Collection | Used by |
| --- | --- | --- |
| `getUsers()` — `lib/api/users-server.ts` | `user` | Admin users table, admin dashboard stats |
| `getPayments()` — `lib/api/payments-server.ts` | `payments` + `user` | Admin payments table |

These use the pooled client in `lib/db.ts` and are marked `server-only`, so they can never be bundled into the browser. Passwords are never read — they live in `account`, not `user`.

### Application snapshots

An application stores a **copy** of the job at apply time (`title`, `companyName`, `jobType`, etc.), so the seeker's applications page renders without joining the jobs collection — and stays accurate even if the job is later edited or deleted.

### Saved jobs

Bookmarks are client-side only: `lib/saved-jobs.ts` keeps an array of job ids in `localStorage` under `hireloop:saved-jobs`, with a custom event so the detail-page button and the Saved Jobs page stay in sync across tabs.

---

## 13. Plans, limits and Stripe checkout

### Plan constants — `lib/plans.ts`

| Constant | Value |
| --- | --- |
| `FREE_APPLICATION_LIMIT` | `2` applications per free seeker |
| `FREE_JOB_LIMIT` | `3` job posts per free recruiter |
| `PRO_PLAN.name` | `Hireloop Pro` |
| `PRO_PLAN.unitAmount` | `2000` (cents → **$20.00**) |
| `PRO_PLAN.currency` | `usd` |

The limits are enforced by the **API**, not the client. The UI reacts to the rejection: the job form shows "Free plan limit reached" and routes to `/checkout?reason=job-limit`.

### Upgrade flow

1. **`POST /api/checkout_sessions`** (`app/api/checkout_sessions/route.ts`)
   - Requires a signed-in session.
   - Accepts `returnTo` (same-origin relative path only) from either a JSON body or a plain form post.
   - Creates a Stripe Checkout Session for the Pro plan, with `metadata.userId` and `client_reference_id` set to the signed-in user.
   - Returns `{ url }` for the Pay button, or a `303` redirect for no-JS form posts.
2. **Stripe** hosts the payment page.
3. **`/checkout/success`** calls **`POST /api/checkout_sessions/verify`**, which runs `verifyAndGrantPremium(sessionId, expectedUserId)`:
   - retrieves the session from Stripe,
   - requires `status === "complete"` and `payment_status === "paid"`,
   - refuses to activate a payment that belongs to another account,
   - upserts one `payments` document (`$setOnInsert` makes retries safe),
   - sets `premium: true` on the user.
4. The billing page also calls `repairPremiumFromPayments(userId)` on load, so a payment recorded but never applied is self-healed.

Because verification runs inside this Next.js app (which definitely has `STRIPE_SECRET_KEY`), a misconfigured second service can never take money without unlocking the plan.

### Testing payments locally

Use Stripe test keys and the test card `4242 4242 4242 4242`, any future expiry, any CVC. Without keys the checkout route responds with a configuration error and no charge is attempted.

---

## 14. Route reference

### Pages

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/browse-jobs` | Public | Job board with search + filters |
| `/browse-jobs/[id]` | Public | Job detail + Apply Now |
| `/company` | Public | About / company page |
| `/pricing` | Public | Pro plan pricing |
| `/payment` | Public | Payment information page |
| `/sign-in` | Public | Email/password sign-in |
| `/sign-up` | Public | Sign-up (seeker or recruiter) |
| `/unauthorized` | Public | Access-denied screen |
| `/checkout` | Signed in | Stripe checkout summary + Pay button |
| `/checkout/success` | Signed in | Verifies the payment and grants Pro |
| `/dashboard/seeker` | Seeker | Seeker home |
| `/dashboard/seeker/applications` | Seeker | My Applications |
| `/dashboard/seeker/saved-jobs` | Seeker | Saved Jobs |
| `/dashboard/seeker/billing` | Seeker | Plan & usage |
| `/dashboard/seeker/settings` | Seeker | Profile settings |
| `/dashboard/recrutier` | Recruiter | Recruiter home (intentional spelling) |
| `/dashboard/recruiter` | Recruiter | Redirect alias → `/dashboard/recrutier` |
| `/dashboard/recruiter/jobs` | Recruiter | Manage Jobs |
| `/dashboard/recruiter/jobs/new` | Recruiter | Post a Job |
| `/dashboard/recruiter/jobs/[id]` | Recruiter | Alias → edit page |
| `/dashboard/recruiter/jobs/[id]/edit` | Recruiter (owner) | Edit Job |
| `/dashboard/recruiter/jobs/[id]/applications` | Recruiter (owner) | Applicants for one job |
| `/dashboard/recruiter/applications` | Recruiter | All applicants |
| `/dashboard/recruiter/my-company` | Recruiter | Company profile summary |
| `/dashboard/recruiter/settings` | Recruiter | Profile settings |
| `/dashboard/admin` | Admin | Admin home |
| `/dashboard/admin/users` | Admin | User management |
| `/dashboard/admin/companies` | Admin | Companies |
| `/dashboard/admin/jobs` | Admin | All jobs |
| `/dashboard/admin/payments` | Admin | Payments |
| `/dashboard/admin/settings` | Admin | Profile settings |

### API routes (this app)

| Route | Method | Description |
| --- | --- | --- |
| `/api/auth/[...all]` | `*` | better-auth handler (sign-up, sign-in, session, sign-out, OAuth) |
| `/api/checkout_sessions` | `POST` | Create a Stripe Checkout Session |
| `/api/checkout_sessions/verify` | `POST` | Verify a completed session and grant Pro |

---

## 15. Design system

Everything is dark-first and hand-built; there is no component library theme to fight.

### Tokens — `app/globals.css`

- Tailwind 4 `@theme inline` maps CSS variables to utility names (`--color-sidebar`, `--font-heading`, …).
- Light and dark palettes are declared on `:root` and `.dark`.
- The site defaults to **dark** (`components/theme-provider.tsx`, `defaultTheme="dark"`, toggle with `Ctrl+D`).
- The dashboard sidebar tokens are **pinned dark** on `[data-sidebar="sidebar"]`, so switching to light mode can never turn the nav white-on-white.

### Brand utilities

| Class | Use |
| --- | --- |
| `.surface-card` | Standard card: rounded-xl, white/10 border, white/3% background |
| `.surface-field` | Inputs and filter controls, with brand focus border |
| `.btn-brand` | Primary button — `#5C53FE` → `#6D64FF` on hover |
| `.brand-chip` | Purple chip for logo tiles, numbered bullets, type pills |

Brand purple is `#5C53FE` (hover `#6D64FF`, soft text `#8B85FF` / `#A6A1FF`).

### Typography

Loaded in `app/layout.tsx` via `next/font/google`:

- **Geist** — body (`--font-sans`)
- **Manrope** — headings (`--font-heading`, used as `font-heading`)
- **Space Mono** — badges (`--font-badge`)
- **Geist Mono** — code (`--font-mono`)

### Dashboard shell — `components/dashboard/page-shell.tsx`

Every dashboard page composes these primitives, which is why the three roles look the same:

| Export | Purpose |
| --- | --- |
| `PageContainer` | `narrow` (max-w-3xl, forms) or `wide` (max-w-6xl, tables) |
| `PageHeader` | Optional purple overline, 28px title, subtitle, right-aligned action |
| `StatCard` | Metric tile with label, value, hint and tone colour |
| `QuickActionCard` | Large linked tile with icon, title, description |
| `SectionCard` | Numbered purple bullet + heading + carded body (job forms) |

### Status colours

Application statuses (`lib/types/applications.ts`) and roles (`lib/types/user.ts`) each have a single `*_META` map that drives labels and pill colours, so a status can never be styled differently in two places.

### Page titles

`components/layout/route-title.tsx` returns a `<title>` element (React 19 hoists it into `<head>`), resolved from a static map plus a few dynamic patterns. Unknown routes fall back to a humanised last segment. Adding a new page means adding one line to `STATIC_TITLES`.

---

## 16. Code style and conventions

- **Prettier** (`.prettierrc`): no semicolons, double quotes, 2-space indent, 80 columns, LF endings, Tailwind class sorting.
- **ESLint**: `eslint-config-next` core-web-vitals + TypeScript.
- **Imports** use the `@/*` alias (`@/lib/...`, `@/components/...`).
- **Components live in two places:** `components/` for shared and shadcn UI, `app/components/` for dashboard-only pieces.
- **Server actions** start with `"use server"` and live under `lib/actions/` or `lib/api/`.
- **`server-only`** guards any module that touches MongoDB directly.
- **shadcn/Base UI:** use `render={<Link href="…" />}`, never `asChild`.
- **Add UI components** with `npx shadcn add <name>` — they land in `components/ui`.
- Run `npm run format` before committing; `lint`, `typecheck` and `build` must stay green.

---

## 17. Deploying to Vercel

The project is already deployed at <https://hireloop-client-blue.vercel.app/>. To deploy your own copy:

### Step 1 — Push the repo

Push `hireloop-client` to GitHub/GitLab/Bitbucket.

### Step 2 — Import into Vercel

1. Go to <https://vercel.com/new>.
2. Select the repository. Framework preset is detected as **Next.js**; leave build settings at their defaults (`npm run build`, output handled automatically).

### Step 3 — Add environment variables

In **Project → Settings → Environment Variables**, add every variable from the [table](#9-environment-variables), with production values:

```env
BETTER_AUTH_SECRET=<strong random secret>
BETTER_AUTH_URL=https://your-app.vercel.app
BETTER_AUTH_TRUSTED_ORIGINS=https://your-app.vercel.app
BETTER_AUTH_DB_URI=mongodb+srv://<user>:<pass>@<cluster>/hireloopdb
NEXT_PUBLIC_API_BASE_URL=https://your-express-api.example.com
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_…
STRIPE_SECRET_KEY=sk_live_…
STRIPE_PRICE_ID=            # optional
```

### Step 4 — Deploy the API too

The client is useless without the Express API. Deploy `../hireloop-server` somewhere reachable (Render, Railway, Fly.io, a VPS…), point it at the **same** MongoDB database, and set `NEXT_PUBLIC_API_BASE_URL` to its public HTTPS URL.

### Step 5 — Allow your domain in MongoDB Atlas

If you use Atlas, add `0.0.0.0/0` (or your host's egress IPs) to the IP access list, otherwise server-side reads fail.

### Step 6 — Deploy and verify

1. Trigger the deployment.
2. Open the URL, sign up as a seeker and as a recruiter.
3. Confirm `/api/auth/get-session` returns a session after sign-in.
4. Confirm `/browse-jobs` loads data from the deployed API.
5. Run one Stripe test payment end-to-end if payments are enabled.

> **Changing domains?** Update `BETTER_AUTH_URL` and add the new origin to `BETTER_AUTH_TRUSTED_ORIGINS`, or sign-in will fail with an "Invalid origin" error.

---

## 18. Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `BETTER_AUTH_DB_URI is not set` on boot | Missing `.env` value | Add it to `.env` or the host's environment variables |
| Sign-in returns **429** | better-auth rate limit | Wait ~60 seconds, then retry |
| "Invalid origin" on sign-in/sign-up | Origin not trusted | Set `BETTER_AUTH_URL` to the exact URL you open, and add it to `BETTER_AUTH_TRUSTED_ORIGINS` |
| Job board is empty, no error | Express API not running or unreachable | Start `../hireloop-server` on port 5000 and check `NEXT_PUBLIC_API_BASE_URL` |
| Dashboard links look invisible | Light theme with light text (old issue) | Already fixed by the pinned sidebar tokens; hard-refresh (`Ctrl + Shift + R`) if you still see it |
| `/dashboard/recruiter` bounces | It is a redirect alias | Use `/dashboard/recrutier` for the recruiter home |
| Signed in but sent to `/unauthorized` | Role mismatch or expired session | Sign out, sign in again; check the user's `role` in MongoDB |
| Admin sign-up rejected | By design | Provision the admin directly in the database |
| Google button missing / fails | Google credentials not configured | Add `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET`; email sign-in still works |
| Checkout says payments are not configured | Stripe keys missing | Add `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` |
| Paid but still on Free | Verification interrupted | Open `/dashboard/seeker/billing` — it re-checks recorded payments and repairs the flag |
| `npm` won't run in PowerShell | Execution policy blocks `npm.ps1` | Use `npm.cmd run dev` |
| Type errors after pulling | Stale generated types | `rm -rf .next && npm run typecheck` |

---

## 19. Known limitations

- **The API is a separate repo.** Cloning this client alone gives you pages but no data.
- **Saved jobs are per-browser.** They live in `localStorage`, not in MongoDB, so they do not follow a user across devices.
- **No company collection yet.** Company summaries on the recruiter "My Company" page and the admin "Companies" page are derived from job posts (`lib/companies.ts`).
- **Jobs created before ownership tracking have no `recruiterId`.** They are publicly visible but belong to no recruiter dashboard.
- **No test suite.** Verification is `lint` + `typecheck` + `build` plus manual checks.
- **Recruiter home URL is misspelled on purpose** (`/dashboard/recrutier`). Renaming the folder would break existing links and is out of scope.

---

## Quick start (TL;DR)

```bash
# 1. API (sibling repo)
cd ../hireloop-server && npm install && npm run dev   # :5000

# 2. Client
cd ../hireloop-client
npm install
cp .env.example .env        # then fill BETTER_AUTH_SECRET / _URL / _DB_URI
npm run dev                 # :3000
```

Then open <http://localhost:3000> — or try the hosted version at <https://hireloop-client-blue.vercel.app/>.
