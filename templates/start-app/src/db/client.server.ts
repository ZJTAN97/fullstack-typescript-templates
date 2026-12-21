import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "../env.server.ts";

export const db = drizzle(env.DATABASE_URL);
