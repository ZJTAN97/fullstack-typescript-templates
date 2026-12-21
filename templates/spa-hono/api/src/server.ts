import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { createApp } from "./app.ts";
import type { Database } from "./db/database.ts";

export function createServer(db: Database, webDist: string) {
  return new Hono()
    .route("/", createApp(db))
    .all("/api/*", (c) => c.notFound())
    .use(serveStatic({ root: webDist }))
    .get("*", serveStatic({ root: webDist, path: "index.html" }));
}
