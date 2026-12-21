import path from "node:path";
import { serve } from "@hono/node-server";
import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "./env.ts";
import { createServer } from "./server.ts";

const db = drizzle(env.DATABASE_URL);
const webDist = path.join(import.meta.dirname, "../../web/dist");

serve({ fetch: createServer(db, webDist).fetch, port: env.PORT }, (info) => {
  console.log(`Listening on http://localhost:${info.port}`);
});
