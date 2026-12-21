import { serve } from "@hono/node-server";
import { drizzle } from "drizzle-orm/node-postgres";
import { createApp } from "./app.ts";
import { env } from "./env.ts";

const db = drizzle(env.DATABASE_URL);

serve({ fetch: createApp(db).fetch, port: env.PORT }, (info) => {
  console.log(`API listening on http://localhost:${info.port}`);
});
