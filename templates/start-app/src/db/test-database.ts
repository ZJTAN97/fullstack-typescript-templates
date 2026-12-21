import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { migrationsFolder } from "./database.ts";

const migratedDatabase = (async () => {
  const client = new PGlite();
  await migrate(drizzle({ client }), { migrationsFolder });
  return client;
})();

export async function createTestDatabase() {
  const client = (await (await migratedDatabase).clone()) as PGlite;
  return drizzle({ client });
}
