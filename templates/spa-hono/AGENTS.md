# AGENTS.md

Conventions for this project. Follow them in generated code as well as hand-written code.

## Layout

- `api/` is a Hono app. `src/app.ts` builds the API (`createApp(db)`) and exports `AppType`;
  `src/server.ts` adds serving the built `web/dist` with an SPA fallback; `src/index.ts` starts it.
  Routes for one resource live in one file (`src/todos.ts`) and are mounted in `app.ts`.
- `web/` is a Vite SPA. File-based routes live in `src/routes/` (`routeTree.gen.ts` is generated;
  never edit it). Data access for a feature lives next to it in `src/` (e.g. `src/todos.ts`).
- `web` depends on `api` for types only (`import type { AppType }`). Never import `api` runtime
  code into `web`.

## Commands

Run `pnpm` from this folder: `pnpm dev`, `pnpm test`, `pnpm lint`, `pnpm format`,
`pnpm typecheck`, `pnpm build`. Before finishing a change, `pnpm lint`, `pnpm format:check`,
`pnpm typecheck` and `pnpm test` must pass. Lint warnings count as failures.

Dependency versions live in the `catalog:` of `pnpm-workspace.yaml`; reference them as
`"catalog:"` in `package.json`.

## TypeScript

- Strict mode with `noUncheckedIndexedAccess`. No `any`, no non-null assertions to silence errors.
- Relative imports keep their `.ts`/`.tsx` extension. Use `import type` for type-only imports.
- Only erasable syntax (no `enum`, `namespace` or constructor parameter properties): Node runs
  the API's TypeScript directly by stripping types.

## Zod at every boundary

- Environment variables: parse `process.env` with a Zod schema at startup (`api/src/env.ts`,
  `web/vite.config.ts`). Read config from the parsed object, never from `process.env` directly.
- HTTP input: every route that takes params, query or a body validates it with
  `zValidator(...)` from `@hono/zod-validator` and reads it with `c.req.valid(...)`.
- Return errors as JSON with a matching status, e.g. `c.json({ error: "Todo not found" }, 404)`.

## Calling the API from `web`

- Only through the `hc` client (`ApiClient` from `web/src/api-client.ts`, available in router
  context as `apiClient`). Never call `fetch` against the API directly; request and response
  types come from `AppType`.
- Unwrap responses with `parseResponse` from `hono/client`; derive types with
  `InferResponseType` / `InferRequestType` instead of writing them by hand.
- Wrap calls in TanStack Query `queryOptions` / `mutationOptions` factories that take the
  `apiClient`. Mutations invalidate the queries they change.
- Use a TanStack DB collection (see `createTodosCollection`) when a list needs optimistic updates
  or client-side live queries; its `onUpdate`/`onInsert`/`onDelete` handlers must call the API
  and then `await collection.utils.refetch()`. Use plain Query options for everything else.
- Load data in route `loader`s (`queryClient.ensureQueryData(...)` or `collection.preload()`),
  so pages render with data.

## UI and styling

- Mantine components only; the theme is `web/src/theme.ts`.
- Custom styles go in a CSS Module next to the component (`*.module.css`), using Mantine's
  PostCSS preset (`rem()`, `light-dark()`, breakpoint mixins). No inline `style`, no global CSS,
  no other styling library.
- Render router links through Mantine with `renderRoot={(props) => <Link {...props} to="..." />}`
  so route params stay typed.

## Database

- Schema in `api/src/db/schema.ts`. After changing it, run `db:generate` and commit the new
  migration in `api/drizzle/`. Never edit an applied migration.
- Route handlers receive the `Database` type, not a concrete driver, so tests can pass PGlite.

## Authentication

None yet. `api/src/auth.ts` is a marked pass-through stub applied in `app.ts`; real auth goes
there. Don't add ad-hoc auth checks elsewhere.

## Tests

Test behaviour through these seams only, never internals:

- **api**: `createTestClient()` (`api/src/test-client.ts`) gives a `testClient` typed with
  `AppType`, backed by a fresh migrated PGlite database per call. Assert on status codes and JSON.
  `server.test.ts` covers static serving with `server.request(...)`.
- **web**: render `<App apiClient={createApiClient(stubFetch)} initialUrl="/path" />` in
  browser mode and interact through accessible roles and labels. The stub `fetch` returns
  responses typed with `InferResponseType`; reuse `fakeTodosApi` in `todos.test.tsx` as the model.
- No Docker or network access in tests. Don't mock modules; inject collaborators instead.
