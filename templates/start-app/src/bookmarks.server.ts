import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import type { Database } from "./db/database.ts";
import { bookmarks } from "./db/schema.ts";

export type Bookmark = typeof bookmarks.$inferSelect;

export const newBookmarkSchema = z.object({
  url: z.url({ protocol: /^https?$/ }).max(2048),
  title: z.string().trim().max(200),
});

export type NewBookmark = z.infer<typeof newBookmarkSchema>;

export function listBookmarks(db: Database) {
  return db.select().from(bookmarks).orderBy(desc(bookmarks.id));
}

export async function addBookmark(db: Database, { url, title }: NewBookmark) {
  const [bookmark] = await db
    .insert(bookmarks)
    .values({ url, title: title || new URL(url).hostname })
    .returning();
  return bookmark;
}

export async function deleteBookmark(db: Database, id: number) {
  await db.delete(bookmarks).where(eq(bookmarks.id, id));
}
