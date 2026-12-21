import { db } from "./client.server.ts";
import { bookmarks } from "./schema.ts";

if ((await db.$count(bookmarks)) === 0) {
  await db.insert(bookmarks).values([
    { title: "TanStack Start", url: "https://tanstack.com/start" },
    { title: "Drizzle ORM", url: "https://orm.drizzle.team" },
    { title: "Mantine", url: "https://mantine.dev" },
  ]);
  console.log("Seeded bookmarks");
} else {
  console.log("Bookmarks already exist; skipping seed");
}

await db.$client.end();
