import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Suspense } from "react";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import type { Bookmark } from "./bookmarks.server.ts";
import { Bookmarks, type BookmarksApi } from "./Bookmarks.tsx";
import { theme } from "./theme.ts";

function fakeBookmarksApi(initial: Bookmark[]): BookmarksApi {
  let bookmarks = [...initial];
  return {
    list: async () => bookmarks,
    add: async ({ url, title }) => {
      const bookmark = { id: bookmarks.length + 1, url, title };
      bookmarks = [bookmark, ...bookmarks];
      return bookmark;
    },
    remove: async (id) => {
      bookmarks = bookmarks.filter((bookmark) => bookmark.id !== id);
    },
  };
}

function renderBookmarks(api: BookmarksApi) {
  return render(
    <MantineProvider theme={theme}>
      <QueryClientProvider client={new QueryClient()}>
        <Suspense>
          <Bookmarks api={api} />
        </Suspense>
      </QueryClientProvider>
    </MantineProvider>,
  );
}

describe("bookmarks", () => {
  it("adds a bookmark to the list", async () => {
    const screen = await renderBookmarks(
      fakeBookmarksApi([{ id: 1, url: "https://tanstack.com", title: "TanStack" }]),
    );
    await expect.element(screen.getByRole("link", { name: "TanStack" })).toBeVisible();

    await screen.getByRole("textbox", { name: "URL" }).fill("https://mantine.dev");
    await screen.getByRole("textbox", { name: "Title" }).fill("Mantine");
    await screen.getByRole("button", { name: "Add bookmark" }).click();

    await expect
      .element(screen.getByRole("link", { name: "Mantine" }))
      .toHaveAttribute("href", "https://mantine.dev");
    await expect.element(screen.getByRole("textbox", { name: "URL" })).toHaveValue("");
  });

  it("deletes a bookmark from the list", async () => {
    const screen = await renderBookmarks(
      fakeBookmarksApi([
        { id: 1, url: "https://tanstack.com", title: "TanStack" },
        { id: 2, url: "https://mantine.dev", title: "Mantine" },
      ]),
    );

    await screen.getByRole("button", { name: "Delete TanStack" }).click();

    await expect.element(screen.getByRole("link", { name: "TanStack" })).not.toBeInTheDocument();
    await expect.element(screen.getByRole("link", { name: "Mantine" })).toBeVisible();
  });
});
