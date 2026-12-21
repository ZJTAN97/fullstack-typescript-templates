import type { AppType } from "@starter/spa-hono-api";
import { hc } from "hono/client";

export function createApiClient(fetch: typeof globalThis.fetch = globalThis.fetch) {
  return hc<AppType>("/", { fetch });
}

export type ApiClient = ReturnType<typeof createApiClient>;
