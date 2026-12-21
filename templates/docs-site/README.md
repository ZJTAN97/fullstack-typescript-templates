# TanStack Start docs site starter

A documentation site on TanStack Start, prerendered to static files. Its sample content is the
guide to the fullstack TypeScript starter kit; replace it with your own.

- Markdown/MDX pages in `content/docs/`, managed by content-collections with a Zod frontmatter
  schema
- Code highlighted at build time with Shiki; tables and other GitHub-flavoured Markdown via
  `remark-gfm`
- Sidebar and previous/next links generated from frontmatter
- Client-side search: no search server or external service
- Mantine with CSS Modules
- Static output served by nginx in Docker

There is no server code, database, environment variable or authentication.

## Requirements

- Node 24+ and pnpm 12 (`corepack enable` picks up the version pinned in `package.json`)
- Docker, for the production image
- A Playwright browser for the browser-mode tests, once per machine:
  `pnpm exec playwright install chromium`

## Run it

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Writing pages

Each page is one MDX file in `content/docs/`; the file name is the URL (`stack.mdx` is
`/docs/stack`). Every page starts with frontmatter:

```yaml
---
title: Why this stack
description: Shown under the heading and used as the meta description.
section: Introduction
order: 3
---
```

| Field         | Meaning                                                       |
| ------------- | ------------------------------------------------------------- |
| `title`       | Page heading, sidebar label and browser title                 |
| `description` | Shown under the heading and used as the meta description      |
| `section`     | Sidebar group the page belongs to                             |
| `order`       | Integer position; sections appear where their first page does |

The schema (`src/frontmatter.ts`) is strict: a missing, empty, misspelled or wrongly typed field
fails the build. MDX components available in pages are passed in `src/DocContent.tsx`
(currently `Callout`).

## Search

At build time each page's MDX is turned into plain text (`toSearchText` in `src/search.ts`). In
the browser, `searchDocs` matches pages where every word of the query starts a word on the page,
and ranks title matches first. It is a plain prefix match, suited to a few dozen pages; for a much
larger site, replace the body of `searchDocs` with a search library.

## Test

```sh
pnpm test
```

Tests need neither Docker nor network access:

- Node tests cover the frontmatter schema, the sidebar derivation and the search logic.
- The search box renders in a real browser (Vitest browser mode) with an injected search
  function.

## Check and build

```sh
pnpm lint          # oxlint, type-aware
pnpm format        # oxfmt (format:check only checks)
pnpm typecheck     # content-collections build, then tsc from TypeScript 7
pnpm build         # dist/client (prerendered HTML + assets)
```

`pnpm build` prerenders every page reachable by links from `/` (the sidebar links them all).
Serve `dist/client` with any static web server.

## Docker

The `Dockerfile` builds the site in a Node 24 stage and serves `dist/client` with nginx
(`nginxinc/nginx-unprivileged`) on port 3000. It installs from `pnpm-lock.yaml`, which your first
`pnpm install` creates: commit it.

```sh
docker build -t docs-site .
docker run -p 3000:3000 docs-site
```

Unknown URLs get nginx's plain 404 page (`nginx.conf`).

## Conventions

See [AGENTS.md](./AGENTS.md).
