import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "../env.ts";
import { todos } from "./schema.ts";

const db = drizzle(env.DATABASE_URL);

if ((await db.$count(todos)) === 0) {
  await db
    .insert(todos)
    .values([
      { title: "Read the template README" },
      { title: "Run the test suite", completed: true },
      { title: "Build something" },
    ]);
  console.log("Seeded todos");
} else {
  console.log("Todos already exist; skipping seed");
}

await db.$client.end();
