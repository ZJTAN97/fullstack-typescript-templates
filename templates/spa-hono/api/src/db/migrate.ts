import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { env } from "../env.ts";
import { migrationsFolder } from "./database.ts";

const db = drizzle(env.DATABASE_URL);
await migrate(db, { migrationsFolder });
await db.$client.end();
console.log("Migrations applied");
