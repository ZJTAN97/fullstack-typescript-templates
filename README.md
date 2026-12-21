# Fullstack TypeScript templates

Opinionated, self-contained starter templates for fullstack TypeScript projects.

| Template                             | What it is                                                                        |
| ------------------------------------ | --------------------------------------------------------------------------------- |
| [`spa-hono`](./templates/spa-hono)   | React SPA (Vite, TanStack Router + Query, Mantine) talking to a Hono API via `hc` |
| [`start-app`](./templates/start-app) | Fullstack TanStack Start app: SSR, server functions, Drizzle + Postgres, Mantine  |
| [`ai-chat`](./templates/ai-chat)     | Streaming AI chat on TanStack Start + TanStack AI, with a Zod-validated tool call |
| [`docs-site`](./templates/docs-site) | Prerendered docs site: MDX, typed frontmatter, Shiki, client-side search          |

## Start a new project from a template

Requires Node 24+ and pnpm 12 (`corepack enable` picks up the pinned version).

```sh
pnpm dlx tiged ZJTAN97/fullstack-typescript-templates/templates/spa-hono my-app
cd my-app
pnpm install
pnpm dev
```

Replace `spa-hono` with the template you want. Each template's README lists any further setup
(such as starting its database).

The copied folder is a complete project: it has its own `pnpm-workspace.yaml` (with the
dependency catalog) and does not depend on anything else in this repository.

Browser-mode tests need a Playwright browser once per machine:

```sh
pnpm exec playwright install chromium
```

## Maintaining this repository

This monorepo exists only to maintain the templates. Install and run everything from the repo
root:

```sh
pnpm install
pnpm lint          # oxlint (type-aware)
pnpm format:check  # oxfmt
pnpm typecheck     # tsc from TypeScript 7 (the native compiler)
pnpm test          # Vitest (node + browser mode)
pnpm build
```

Each command fans out to every template under `templates/`.

Shared dependency versions live in the `catalog:` of the root `pnpm-workspace.yaml`. Each
template repeats the entries it uses in its own `pnpm-workspace.yaml` so it still installs after
being copied out; update both when bumping a version.

Avoid running `pnpm` commands from inside a template folder: pnpm treats it as a separate
workspace and installs a second copy of its dependencies there.
