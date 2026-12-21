import { describe, expect, it } from "vitest";
import { addBookmark, deleteBookmark, listBookmarks } from "./bookmarks.server.ts";
import { createTestDatabase } from "./db/test-database.ts";

describe("bookmarks", () => {
  it("lists bookmarks newest first", async () => {
    const db = await createTestDatabase();
    await addBookmark(db, { url: "https://tanstack.com", title: "TanStack" });
    await addBookmark(db, { url: "https://mantine.dev", title: "Mantine" });

    expect(await listBookmarks(db)).toEqual([
      { id: 2, url: "https://mantine.dev", title: "Mantine" },
      { id: 1, url: "https://tanstack.com", title: "TanStack" },
    ]);
  });

  it("uses the site's host name as the title when none is given", async () => {
    const db = await createTestDatabase();

    const bookmark = await addBookmark(db, {
      url: "https://www.example.com/docs?page=2",
      title: "",
    });

    expect(bookmark).toEqual({
      id: 1,
      url: "https://www.example.com/docs?page=2",
      title: "www.example.com",
    });
  });

  it("deletes a bookmark", async () => {
    const db = await createTestDatabase();
    await addBookmark(db, { url: "https://tanstack.com", title: "TanStack" });
    await addBookmark(db, { url: "https://mantine.dev", title: "Mantine" });

    await deleteBookmark(db, 1);

    expect(await listBookmarks(db)).toEqual([
      { id: 2, url: "https://mantine.dev", title: "Mantine" },
    ]);
  });
});
