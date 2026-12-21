FROM node:24-alpine AS base
WORKDIR /app
RUN corepack enable

FROM base AS build
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY api/package.json api/
COPY web/package.json web/
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm --filter @starter/spa-hono-web run build
RUN pnpm --filter @starter/spa-hono-api deploy --prod /prod/api

FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /prod/api api
COPY --from=build /app/web/dist web/dist
USER node
EXPOSE 3001
CMD ["node", "api/src/index.ts"]
