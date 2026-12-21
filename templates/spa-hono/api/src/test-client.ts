import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { testClient } from "hono/testing";
import { createApp } from "./app.ts";
import { migrationsFolder } from "./db/database.ts";

const migratedDatabase = (async () => {
  const client = new PGlite();
  await migrate(drizzle({ client }), { migrationsFolder });
  return client;
})();

export async function createTestClient() {
  const client = (await (await migratedDatabase).clone()) as PGlite;
  return testClient(createApp(drizzle({ client })));
}
