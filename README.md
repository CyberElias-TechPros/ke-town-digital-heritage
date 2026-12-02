# KE Town Digital Heritage

A Next.js **fullstack** app preserving 1200+ years of Kalabari heritage: history, culture,
elder stories, a community social platform, artisan marketplace, events, genealogy and
civic engagement — with one deployment serving both the UI and the JSON API.

## Stack

| Layer     | Technology                                                                 |
| --------- | -------------------------------------------------------------------------- |
| Framework | **Next.js 15** (App Router, React 19, TypeScript)                          |
| UI        | Tailwind CSS + shadcn/ui (Radix) + framer-motion + TanStack Query           |
| API       | Hono route handlers mounted at `/api` via a single catch-all route         |
| Database  | **libsql / SQLite** — local file in dev, Turso in production (D1-compatible)|
| Media     | Filesystem-backed media store (swap for R2/S3 in production)               |
| Auth      | HS256 JWT (WebCrypto PBKDF2 password hashing) — same tokens as before      |

One codebase, one origin, no CORS: the React pages and every `/api/*` endpoint ship from
the same Next.js server.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000  (UI + API)
```

The SQLite database (`file:./.data/ke-town.db`, gitignored) is created and migrated
automatically on the first API request. To seed demo heritage content and accounts:

```bash
npm run db:seed      # admin@ketown.com.ng / KEtown@2026 (administrator)
                     # amina@ketown.com.ng / KEtown@2026 (content manager)
                     # tari@ketown.com.ng  / KEtown@2026 (seller — Dokubo Loom)
                     # boma@ketown.com.ng  / KEtown@2026 (member + mentor)
```

### Database CLI

```bash
npm run db:migrate            # apply pending migrations to DATABASE_URL
npm run db:seed               # seed content + demo accounts
npm run db:reset              # delete the local DB, re-migrate, re-seed

# Remote (Turso):
DATABASE_URL="libsql://your-db.turso.io?authToken=..." npm run db:migrate
```

## Architecture

```
src/
├── app/
│   ├── api/[[...route]]/route.ts   ← mounts the Hono API app (all /api/* endpoints)
│   ├── layout.tsx                  ← root layout: metadata, JSON-LD, providers
│   ├── providers.tsx               ← QueryClient / Auth / toast / opening curtain
│   ├── not-found.tsx
│   ├── (site)/…                    ← public + standalone pages (history, gallery, profile, …)
│   └── (social)/…                  ← feed, groups, events, marketplace… wrapped in SocialMediaLayout
├── components/                     ← ported SPA components (shadcn/ui, cinema, layout)
├── contexts/AuthContext.tsx        ← JWT auth (localStorage), unchanged behaviour
├── hooks/                          ← useWebSocket (graceful REST fallback), toasts, …
├── lib/
│   ├── api.ts                      ← API client (same-origin /api)
│   ├── router.tsx                  ← react-router → Next.js compatibility shim
│   ├── assets.ts                   ← static asset URLs (public/images)
│   ├── seo.ts                      ← per-page metadata registry
│   └── server/                     ← THE API (ported from the Cloudflare Worker)
│       ├── api-app.ts              ← Hono app: routes, health, media, rate limits
│       ├── bindings.ts             ← DB/MEDIA/CACHE adapters + env vars
│       ├── migrations.ts           ← embedded schema migrations
│       ├── routes/                 ← auth, social, messaging, marketplace, … (ported 1:1)
│       └── lib/                    ← db (D1-over-libsql), http, jwt, crypto, users
└── pages/                          ← original page components, now rendered by app routes
```

### The API layer

`worker/src` (Cloudflare Worker) was ported into `src/lib/server` with the platform
bindings swapped for Node equivalents — route modules are unchanged:

- **D1 → libsql**: `src/lib/server/lib/db.ts` implements the D1 prepared-statement API
  (`prepare().bind().all/first/run`, `batch`) over `@libsql/client`.
- **R2 → filesystem**: `src/lib/server/bindings.ts` stores uploads under `MEDIA_DIR`
  (default `.data/media`) with metadata sidecars. Swap `FsMedia` for a real R2/S3 client
  when moving to serverless production.
- **KV → in-memory**: rate limiting and notification prefs live in a per-process map.
  On a single server this is equivalent; on serverless, move the cache to a shared store
  (e.g. Upstash Redis) if strict limits matter.
- **Durable Objects → REST polling**: Next.js route handlers can't hold WebSockets, so
  the realtime hub degrades gracefully — the client probes `/api/realtime/stats` and
  falls back to react-query polling. Writes were always REST ("writes go through REST,
  delivery comes over the socket"), so nothing is lost.
- **Cron → endpoint**: the nightly digest/housekeeping now lives at
  `POST /api/admin/maintenance` (admin-only). Schedule it with Vercel Cron or similar.

### Environment variables

See `.env` (local dev, committed with dev-only values) — in production set:

| Variable            | Purpose                                            |
| ------------------- | -------------------------------------------------- |
| `DATABASE_URL`      | libsql/Turso connection URL (required)             |
| `JWT_SECRET`        | Strong unique secret (`openssl rand -hex 32`)      |
| `MEDIA_DIR`         | Upload storage directory (default `.data/media`)   |
| `APP_URL`           | Public origin, used in email links/config          |
| `NEXT_PUBLIC_API_SERVERS` | Optional client failover origins (usually unset) |

## Deployment (Vercel or Node)

```bash
npm run build       # next build
npm run start       # next start
```

- Vercel: framework auto-detected (`vercel.json` pins `nextjs`). Set the env vars above;
  note serverless filesystems are ephemeral — use Turso + an object store for media, or
  deploy to a Node host (Fly/Render/VPS) where the built-in file DB + media shim work as-is.
- Migrations run automatically on first boot; `npm run db:migrate` also works remotely.

## Legacy reference material (kept, not part of the build)

- `worker/` — the original Cloudflare Worker backend (Hono + D1 + R2 + Durable Objects)
- `server/` — an earlier Express/MongoDB prototype
- `*.md` design documents, `bun.lock`/`package-lock.json` history

## Scripts

| Command           | What it does                          |
| ----------------- | ------------------------------------- |
| `npm run dev`     | Next dev server (UI + API) on :3000   |
| `npm run build`   | Production build                      |
| `npm run start`   | Production server                     |
| `npm run lint`    | ESLint                                |
| `npm test`        | Vitest smoke + lib tests              |
| `npm run db:*`    | Migrate / seed / reset the database   |
