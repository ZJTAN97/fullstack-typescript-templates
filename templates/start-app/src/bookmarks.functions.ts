import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { auth } from "./auth.ts";
import {
  addBookmark,
  deleteBookmark,
  listBookmarks,
  newBookmarkSchema,
} from "./bookmarks.server.ts";
import { db } from "./db/client.server.ts";

export const getBookmarks = createServerFn({ method: "GET" })
  .middleware([auth])
  .handler(() => listBookmarks(db));

export const createBookmark = createServerFn({ method: "POST" })
  .middleware([auth])
  .validator(newBookmarkSchema)
  .handler(({ data }) => addBookmark(db, data));

export const removeBookmark = createServerFn({ method: "POST" })
  .middleware([auth])
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(({ data }) => deleteBookmark(db, data.id));
