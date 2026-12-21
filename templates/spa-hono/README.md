# SPA + Hono starter

A React single-page app talking to a Hono API over Hono's typed RPC client.

- `web/`: Vite, React, TanStack Router, Query and DB, Mantine with CSS Modules
- `api/`: Hono, Zod, Drizzle ORM and Postgres

In development, Vite serves the app and proxies `/api` to Hono. In production, Hono serves the
built app too, so you deploy one Node process in one Docker image.

## Requirements

- Node 24+ and pnpm 12 (`corepack enable` picks up the version pinned in `package.json`)
- Docker, for the local Postgres database and the production image
- A Playwright browser for the browser-mode tests, once per machine:
  `pnpm exec playwright install chromium`

## Run it

```sh
pnpm install
cp api/.env.example api/.env
docker compose up -d --wait
pnpm --filter @starter/spa-hono-api db:migrate
pnpm --filter @starter/spa-hono-api db:seed
pnpm dev
```

Open http://localhost:5173. The API listens on http://localhost:3001.

Environment variables are validated with Zod at startup (`api/src/env.ts`, `web/vite.config.ts`).
See the `.env.example` files for what each package reads.

## Database

Postgres 18 runs from `compose.yaml` and keeps its data in a Docker volume
(`docker compose down -v` deletes it). The schema lives in `api/src/db/schema.ts`.

| Command (run from this folder)                    | What it does                               |
| ------------------------------------------------- | ------------------------------------------ |
| `pnpm --filter @starter/spa-hono-api db:generate` | Write a SQL migration for schema changes   |
| `pnpm --filter @starter/spa-hono-api db:migrate`  | Apply pending migrations to `DATABASE_URL` |
| `pnpm --filter @starter/spa-hono-api db:seed`     | Insert sample todos if the table is empty  |

Commit the generated files under `api/drizzle/`. Tests use the same migrations.

## Test

```sh
pnpm test
```

Tests need neither Docker nor network access:

- `api` tests call the Hono app in-process through `testClient`, against PGlite (Postgres
  compiled to WebAssembly) with the real migrations applied.
- `web` tests render the app in a real browser (Vitest browser mode) and give the `hc` client a
  stub `fetch` instead of a running API.

## Check and build

```sh
pnpm lint          # oxlint, type-aware
pnpm format        # oxfmt (format:check only checks)
pnpm typecheck     # tsc from TypeScript 7
pnpm build         # web/dist
```

The API has no build step: Node 24 runs its TypeScript directly. To try the production setup
without Docker, run `pnpm build`, then `pnpm --filter @starter/spa-hono-api start` and open
http://localhost:3001.

## Docker

The `Dockerfile` builds the app and produces a Node 24 image that serves the app and the API on
port 3001. It installs from `pnpm-lock.yaml`, which your first `pnpm install` creates: commit
it.

```sh
docker build -t spa-hono .
docker run --rm -e DATABASE_URL=postgres://... spa-hono node api/src/db/migrate.ts
docker run -p 3001:3001 -e DATABASE_URL=postgres://... spa-hono
```

Inside a container, `localhost` is the container itself: point `DATABASE_URL` at a host the
container can reach (for the compose database on Docker Desktop, `host.docker.internal`).

## Authentication

There is none. `api/src/auth.ts` is a pass-through middleware on `/api/todos`, marked as the
place to verify sessions or tokens from your identity provider.

## Conventions

See [AGENTS.md](./AGENTS.md).
