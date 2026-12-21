# TanStack Start starter

A fullstack React app on TanStack Start: server-rendered pages, server functions for data, and
Postgres through Drizzle.

- TanStack Start (Router + server functions), TanStack Query for data on the page
- Mantine with CSS Modules
- Zod, Drizzle ORM and Postgres
- Nitro builds the production server: one Node process in one Docker image

## Requirements

- Node 24+ and pnpm 12 (`corepack enable` picks up the version pinned in `package.json`)
- Docker, for the local Postgres database and the production image
- A Playwright browser for the browser-mode tests, once per machine:
  `pnpm exec playwright install chromium`

## Run it

```sh
pnpm install
cp .env.example .env
docker compose up -d --wait
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open http://localhost:3000. `/bookmarks` is the database-backed example.

Environment variables are validated with Zod in `src/env.server.ts`. The Nitro plugin
`src/validate-env.plugin.ts` loads it when the server starts, so a production server with bad
config exits at boot (in `pnpm dev`, the first request shows the error). See `.env.example` for
what the app reads. `pnpm dev` loads `.env` automatically.

## Database

Postgres 18 runs from `compose.yaml` and keeps its data in a Docker volume
(`docker compose down -v` deletes it). The schema lives in `src/db/schema.ts`.

| Command            | What it does                                  |
| ------------------ | --------------------------------------------- |
| `pnpm db:generate` | Write a SQL migration for schema changes      |
| `pnpm db:migrate`  | Apply pending migrations to `DATABASE_URL`    |
| `pnpm db:seed`     | Insert sample bookmarks if the table is empty |

Commit the generated files under `drizzle/`. Tests use the same migrations.

## Test

```sh
pnpm test
```

Tests need neither Docker nor network access:

- Server modules (`*.server.ts`) are called directly, against PGlite (Postgres compiled to
  WebAssembly) with the real migrations applied.
- Components render in a real browser (Vitest browser mode), with fake implementations passed
  in place of the server functions.

## Check and build

```sh
pnpm lint          # oxlint, type-aware
pnpm format        # oxfmt (format:check only checks)
pnpm typecheck     # tsc from TypeScript 7
pnpm build         # .output/ (Nitro server + client assets)
```

To try the production build without Docker, run `pnpm build`, then `pnpm start` and open
http://localhost:3000. `.output/` is self-contained: `node .output/server/index.mjs` needs no
`node_modules`. Set `PORT` to listen on another port.

## Docker

The `Dockerfile` builds the app and produces a Node 24 image that serves it on port 3000. It
installs from `pnpm-lock.yaml`, which your first `pnpm install` creates: commit it.

```sh
docker build -t start-app .
docker run --rm -e DATABASE_URL=postgres://... start-app node src/db/migrate.ts
docker run -p 3000:3000 -e DATABASE_URL=postgres://... start-app
```

Inside a container, `localhost` is the container itself: point `DATABASE_URL` at a host the
container can reach (for the compose database on Docker Desktop, `host.docker.internal`).

## Authentication

There is none. `src/auth.ts` is a pass-through server function middleware on the bookmark server
functions, marked as the place to verify sessions or tokens from your identity provider.

## Conventions

See [AGENTS.md](./AGENTS.md).
