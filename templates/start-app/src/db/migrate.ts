import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "./client.server.ts";
import { migrationsFolder } from "./database.ts";

await migrate(db, { migrationsFolder });
await db.$client.end();
console.log("Migrations applied");
