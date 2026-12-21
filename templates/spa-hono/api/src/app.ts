import { Hono } from "hono";
import { auth } from "./auth.ts";
import type { Database } from "./db/database.ts";
import { createTodoRoutes } from "./todos.ts";

export function createApp(db: Database) {
  return new Hono()
    .basePath("/api")
    .get("/health", (c) => c.json({ status: "ok" }))
    .use("/todos/*", auth)
    .route("/todos", createTodoRoutes(db));
}

export type AppType = ReturnType<typeof createApp>;
