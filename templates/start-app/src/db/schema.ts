import { pgTable, serial, text } from "drizzle-orm/pg-core";

export const bookmarks = pgTable("bookmarks", {
  id: serial().primaryKey(),
  title: text().notNull(),
  url: text().notNull(),
});
