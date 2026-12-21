import { Hono } from "hono";
import type { Database } from "./db/database.ts";
import { createTodoRoutes } from "./todos.ts";

export function createApp(db: Database) {
  return new Hono()
    .basePath("/api")
    .get("/health", (c) => c.json({ status: "ok" }))
    .route("/todos", createTodoRoutes(db));
}

export type AppType = ReturnType<typeof createApp>;
