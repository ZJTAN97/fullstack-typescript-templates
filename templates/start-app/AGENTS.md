# AGENTS.md

Conventions for this project. Follow them in generated code as well as hand-written code.

## Layout

One package, everything under `src/`:

- `routes/`: file-based routes (`routeTree.gen.ts` is generated; never edit it). `__root.tsx`
  renders the HTML shell and `MantineProvider`; `router.tsx` creates the router and a
  `QueryClient` per request.
- A feature is a set of files named after it, e.g. bookmarks:
  - `bookmarks.server.ts`: business logic and Drizzle access, plain functions that take `db`
  - `bookmarks.functions.ts`: server functions, thin wrappers that validate input and call the
    server module
  - `Bookmarks.tsx` (+ `Bookmarks.module.css`, `Bookmarks.test.tsx`): the UI
  - `routes/bookmarks.tsx`: the page that loads the data and wires server functions into the UI
- `env.server.ts` parses environment variables; `validate-env.plugin.ts` (a Nitro plugin) loads
  it when the server starts, so a production server with bad config exits at boot.
- `db/`: schema, the `Database` type, the Postgres client (`client.server.ts`) and the
  migrate/seed scripts. `drizzle/` at the root holds the migrations.

## Commands

Run `pnpm` from this folder: `pnpm dev`, `pnpm test`, `pnpm lint`, `pnpm format`,
`pnpm typecheck`, `pnpm build`, `pnpm start`. Before finishing a change, `pnpm lint`,
`pnpm format:check`, `pnpm typecheck` and `pnpm test` must pass. Lint warnings count as
failures.

Dependency versions live in the `catalog:` of `pnpm-workspace.yaml`; reference them as
`"catalog:"` in `package.json`. `nitro` is pinned to an exact release candidate on purpose;
bump it deliberately and check the production build still runs.

## TypeScript

- Strict mode with `noUncheckedIndexedAccess`. No `any`, no non-null assertions to silence errors.
- Relative imports keep their `.ts`/`.tsx` extension. Use `import type` for type-only imports
  (enforced by lint; `verbatimModuleSyntax` is off because it would pull server code into the
  client bundle).
- Only erasable syntax (no `enum`, `namespace` or constructor parameter properties): Node runs
  the migrate and seed scripts by stripping types.

## Server code

- Files ending in `.server.ts` are server-only. Import them from `*.functions.ts`, other
  server modules and scripts, never from components or routes (types are fine:
  `import type`).
- A server function only validates and delegates:
  `createServerFn({ method }).validator(zodSchema).handler(({ data }) => serverModuleFn(db, data))`,
  with `.middleware([auth])` before `.validator` when it needs a user. Use `GET` for reads and
  `POST` for writes. Business rules live in the server module, where
  tests can reach them.
- Naming: server module functions say what they do to the data (`listBookmarks`,
  `addBookmark`, `deleteBookmark`); server functions are the endpoints the client calls
  (`getBookmarks`, `createBookmark`, `removeBookmark`). The two sets differ because a
  `.functions.ts` file imports both.

## Zod at every boundary

- Environment variables: add them to the schema in `env.server.ts` and `.env.example`. Read
  config from the exported `env`, never from `process.env` directly.
- Server function input: every server function that takes data has a `.validator(...)` with a
  Zod schema. Export the schema from the server module when the module's types come from it
  (`newBookmarkSchema`).

## Data on the page

- Routes load data in their `loader` through TanStack Query:
  `context.queryClient.query({ ...xQueryOptions(serverFn), staleTime: "static" })`, so the page
  is server-rendered with data and the client reuses it.
- A feature exports a `queryOptions` factory that takes the fetching function
  (`bookmarksQueryOptions(list)`); the loader and the component share it. Components read with
  `useSuspenseQuery`.
- Components never import server functions. They take what they need as props (an `api` object
  like `BookmarksApi`, or a single function like `greet`), and the route passes server functions
  in through `useServerFn`. This is what lets tests render components without a server.
- Mutations are `useMutation` calls inside the component that owns them, and invalidate the
  queries they change on success. Extract a `mutationOptions` factory only when a second place
  needs the same mutation.

## UI and styling

- Mantine components only; the theme is `src/theme.ts`.
- Custom styles go in CSS Modules using Mantine's PostCSS preset (`rem()`, `light-dark()`,
  breakpoint mixins). A component's styles sit next to it (`Bookmarks.module.css`); page layout
  classes shared by routes are in `routes/page.module.css`. No inline `style`, no global CSS
  besides Mantine's own stylesheet, no other styling library.
- Render router links through Mantine with `renderRoot={(props) => <Link {...props} to="..." />}`
  so route params stay typed.

## Database

- Schema in `src/db/schema.ts`. After changing it, run `pnpm db:generate` and commit the new
  migration in `drizzle/`. Never edit an applied migration.
- Server modules take the `Database` type, not a concrete driver, so tests can pass PGlite.

## Authentication

None yet. `src/auth.ts` is a marked pass-through server function middleware, attached to the
bookmark server functions with `.middleware([auth])`. Real auth goes there; attach it to every
server function that needs a user. Don't add ad-hoc auth checks elsewhere.

## Production

`pnpm build` runs Vite with the Nitro plugin and writes a self-contained server to `.output/`
(`node .output/server/index.mjs`). The Docker image runs that and also carries the package source
(`src/`, `drizzle/`) with its production dependencies, so `node src/db/migrate.ts` works inside
it.

## Tests

Test behaviour through these seams only, never internals:

- **Server modules**: call `*.server.ts` functions directly with `createTestDatabase()`
  (`src/db/test-database.ts`), a PGlite database with the real migrations applied. Assert on
  returned values. Modules that read `env` need `vi.stubEnv(...)` before a dynamic `import()`.
- **Components**: render them in browser mode inside `MantineProvider` (and a
  `QueryClientProvider` when they use Query), pass fakes for the server functions (see
  `fakeBookmarksApi` in `Bookmarks.test.tsx`), and interact through accessible roles and labels.
- No Docker or network access in tests. Don't mock modules; inject collaborators instead.
