# TanStack Start AI chat starter

A streaming chat app on TanStack Start and TanStack AI. It talks to any OpenAI-compatible Chat
Completions endpoint and shows how to give the model a tool whose input is validated with Zod.

- TanStack Start (Router + server routes), TanStack AI with the OpenAI-compatible adapter
- Mantine with CSS Modules
- Zod for environment variables, the chat request and the tool's input
- Chat history lives in the browser tab only: no database
- Nitro builds the production server: one Node process in one Docker image

## Requirements

- Node 24+ and pnpm 12 (`corepack enable` picks up the version pinned in `package.json`)
- An OpenAI-compatible endpoint and API key (a company gateway, Azure OpenAI, vLLM, Ollama...)
- Docker, for the production image
- A Playwright browser for the browser-mode tests, once per machine:
  `pnpm exec playwright install chromium`

## Run it

```sh
pnpm install
cp .env.example .env   # then set AI_BASE_URL, AI_API_KEY and AI_MODEL
pnpm dev
```

Open http://localhost:3000 and ask, for example, "What is 100 °C in Fahrenheit?". The model calls
the `convert_temperature` tool, the server runs it, the result shows in the chat, and the model
streams its answer.

Environment variables are validated with Zod in `src/env.server.ts`. The Nitro plugin
`src/validate-env.plugin.ts` loads it when the server starts, so a production server with bad
config exits at boot (in `pnpm dev`, the first chat request shows the error). `pnpm dev` loads
`.env` automatically.

## How a chat request flows

1. `src/Chat.tsx` sends the conversation with `useChat` to `POST /api/chat`.
2. `src/routes/api.chat.ts` passes the request to `handleChat` in `src/chat.server.ts`, which
   checks the body, adds the server's system prompt and tools, and calls the model.
3. The reply streams back as server-sent events. When the model calls a tool, the server checks
   the input against the tool's Zod schema, runs it, sends the result to the model, and the
   model continues. Invalid input never reaches the tool: the model gets the validation error
   instead.

The example tool is in `src/temperature.ts` (definition: name, description, Zod input and
output schemas) and `src/temperature.server.ts` (the implementation). It needs no network, so
the demo and the tests work offline.

## Test

```sh
pnpm test
```

Tests need neither network access nor an API key. They use `fakeText()` from
`@tanstack/ai/testing`, a model adapter that streams scripted replies and tool calls:

- The tool is called directly (`temperature.server.test.ts`).
- The chat endpoint is driven through the fake adapter (`chat.server.test.ts`).
- The chat UI renders in a real browser (Vitest browser mode) and talks to the real endpoint
  code through the fake adapter (`Chat.test.tsx`).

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
docker build -t ai-chat .
docker run -p 3000:3000 -e AI_BASE_URL=https://... -e AI_API_KEY=... -e AI_MODEL=... ai-chat
```

Inside a container, `localhost` is the container itself: a model server on your machine is at
`host.docker.internal` (on Linux, add `--add-host=host.docker.internal:host-gateway`).

## Authentication

There is none. `src/auth.ts` is a pass-through request middleware on `/api/chat`, marked as the
place to verify sessions or tokens from your identity provider.

## Conventions

See [AGENTS.md](./AGENTS.md).
