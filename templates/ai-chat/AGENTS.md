# AGENTS.md

Conventions for this project. Follow them in generated code as well as hand-written code.

## Layout

One package, everything under `src/`:

- `routes/`: file-based routes (`routeTree.gen.ts` is generated; never edit it). `__root.tsx`
  renders the HTML shell and `MantineProvider`; `index.tsx` is the chat page (page layout
  classes in `index.module.css`); `api.chat.ts` is the server route the chat posts to.
- `chat.server.ts`: `handleChat(request, adapter)`, the chat endpoint. It validates the body,
  sets the system prompt and the tools, and streams the model's reply as server-sent events.
- `model.server.ts`: the model adapter built from env (`openaiCompatibleText`). Only the route
  imports it, so tests never need env or a real model.
- A tool is two files named after it, e.g. the temperature tool:
  - `temperature.ts`: the definition (`toolDefinition` with name, description and Zod
    `inputSchema`/`outputSchema`). Shared: the server runs it and the UI uses it for types.
  - `temperature.server.ts`: the implementation (`definition.server(...)`), server-only.
- `Chat.tsx` (+ `Chat.module.css`, `Chat.test.tsx`): the chat UI, including how each tool's
  result is shown.
- `env.server.ts` parses environment variables; `validate-env.plugin.ts` (a Nitro plugin) loads
  it when the server starts, so a production server with bad config exits at boot.
- `auth.ts`: the authentication stub (see below).

## Commands

Run `pnpm` from this folder: `pnpm dev`, `pnpm test`, `pnpm lint`, `pnpm format`,
`pnpm typecheck`, `pnpm build`, `pnpm start`. Before finishing a change, `pnpm lint`,
`pnpm format:check`, `pnpm typecheck` and `pnpm test` must pass. Lint warnings count as
failures.

Dependency versions live in the `catalog:` of `pnpm-workspace.yaml`; reference them as
`"catalog:"` in `package.json`. `nitro` is pinned to an exact release candidate on purpose;
bump it deliberately and check the production build still runs.

TanStack AI moves fast. Its packages ship agent docs that match the installed version: read
`node_modules/@tanstack/ai/skills/` (tool calling, adapters, streaming, testing) before relying
on memory.

## TypeScript

- Strict mode with `noUncheckedIndexedAccess`. No `any`, no non-null assertions to silence errors.
- Relative imports keep their `.ts`/`.tsx` extension. Use `import type` for type-only imports
  (enforced by lint; `verbatimModuleSyntax` is off because it would pull server code into the
  client bundle).
- Only erasable syntax (no `enum`, `namespace` or constructor parameter properties).

## Server code

- Files ending in `.server.ts` are server-only. Import them from server routes and other server
  modules, never from components (types are fine: `import type`).
- The model provider is configured only through env (`AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`).
  Endpoint logic takes the adapter as a parameter (`handleChat(request, adapter)`) so tests can
  pass a fake.
- The server decides the system prompt and the tools. Client-sent system/developer messages are
  rejected, and tools declared in the request body are ignored.

## Tools

- Define a tool with `toolDefinition({ name, description, inputSchema, outputSchema })` using Zod
  schemas. Describe fields with `.meta({ description })`; the model reads them.
- Implement it with `.server(...)` in a `.server.ts` file and add it to `tools` in
  `chat.server.ts`. TanStack AI validates the model's input against `inputSchema` before running
  the tool; invalid input never reaches your code, and the model gets the error instead. Don't
  re-validate inside the implementation.
- Keep tools small and deterministic where you can. Business rules belong in the implementation
  (or a plain module it calls), where tests can reach them.
- To show a tool's result, add its definition to `tools` in `Chat.tsx` (this types the
  `tool-call` parts) and render the part by `part.name`: `part.input` and `part.output` are
  typed from the schemas, and `part.state === "error"` means the call failed.

## Zod at every boundary

- Environment variables: add them to the schema in `env.server.ts` and `.env.example`. Read
  config from the exported `env`, never from `process.env` directly.
- Chat request: `handleChat` checks the AG-UI body and rejects messages with roles the client
  may not send.
- Tool input and output: the tool's `inputSchema`/`outputSchema`.

## Chat state

The conversation lives in `useChat` state in the browser tab (a constant `threadId`); nothing is
stored on the server. Reloading the page starts a new conversation.

## UI and styling

- Mantine components only; the theme is `src/theme.ts`.
- Custom styles go in CSS Modules using Mantine's PostCSS preset (`rem()`, `light-dark()`,
  breakpoint mixins). A component's styles sit next to it (`Chat.module.css`). No inline `style`,
  no global CSS besides Mantine's own stylesheet, no other styling library.
- Components take what they talk to as props: `Chat` takes a `connection`, so tests can pass one
  that calls the endpoint code directly.

## Authentication

None yet. `src/auth.ts` is a marked pass-through request middleware, attached to `/api/chat`
with `server.middleware`. Real auth goes there; attach it to every server route that needs a
user. Don't add ad-hoc auth checks elsewhere.

## Production

`pnpm build` runs Vite with the Nitro plugin and writes a self-contained server to `.output/`
(`node .output/server/index.mjs`). The Docker image contains only that folder.

## Tests

Test behaviour through these seams only, never internals:

- **Tools**: call the server tool's `execute` directly and assert on the result; check that
  `inputSchema` rejects bad input.
- **Chat endpoint**: call `handleChat` with a `Request` and a `fakeText()` adapter from
  `@tanstack/ai/testing`. Script replies with `model.setResponses([...])`: `{ text }`,
  `{ toolCalls: [{ name, input }] }` followed by the reply the model gives after the tool runs,
  or `{ error }`. Assert on the server-sent events.
- **Components**: render them in browser mode inside `MantineProvider`, pass
  `fetchServerSentEvents` with a `fetchClient` that calls `handleChat` with a fake adapter (see
  `renderChat` in `Chat.test.tsx`), and interact through accessible roles and labels.
- No network access or API key in tests. Don't mock modules; inject collaborators instead.
