import { describe, expect, it } from "vitest";
import { buildSidebar, pageNeighbours } from "./navigation.ts";

describe("buildSidebar", () => {
  it("groups pages into sections, ordered by the order field", () => {
    const sidebar = buildSidebar([
      { slug: "mdx", title: "MDX", section: "Writing", order: 4 },
      { slug: "install", title: "Install", section: "Introduction", order: 2 },
      { slug: "frontmatter", title: "Frontmatter", section: "Writing", order: 3 },
      { slug: "welcome", title: "Welcome", section: "Introduction", order: 1 },
    ]);

    expect(sidebar).toEqual([
      {
        title: "Introduction",
        pages: [
          { slug: "welcome", title: "Welcome" },
          { slug: "install", title: "Install" },
        ],
      },
      {
        title: "Writing",
        pages: [
          { slug: "frontmatter", title: "Frontmatter" },
          { slug: "mdx", title: "MDX" },
        ],
      },
    ]);
  });

  it("places each section where its lowest-ordered page is", () => {
    const sidebar = buildSidebar([
      { slug: "faq", title: "FAQ", section: "Introduction", order: 30 },
      { slug: "mdx", title: "MDX", section: "Writing", order: 20 },
      { slug: "welcome", title: "Welcome", section: "Introduction", order: 10 },
    ]);

    expect(sidebar.map((section) => section.title)).toEqual(["Introduction", "Writing"]);
    expect(sidebar[0]?.pages.map((page) => page.slug)).toEqual(["welcome", "faq"]);
  });

  it("sorts pages with the same order by title", () => {
    const sidebar = buildSidebar([
      { slug: "zod", title: "Zod", section: "Stack", order: 1 },
      { slug: "hono", title: "Hono", section: "Stack", order: 1 },
    ]);

    expect(sidebar[0]?.pages.map((page) => page.title)).toEqual(["Hono", "Zod"]);
  });
});

describe("pageNeighbours", () => {
  const sidebar = [
    { title: "Introduction", pages: [{ slug: "welcome", title: "Welcome" }] },
    {
      title: "Writing",
      pages: [
        { slug: "frontmatter", title: "Frontmatter" },
        { slug: "mdx", title: "MDX" },
      ],
    },
  ];

  it("links to the pages before and after, across sections", () => {
    expect(pageNeighbours(sidebar, "frontmatter")).toEqual({
      previous: { slug: "welcome", title: "Welcome" },
      next: { slug: "mdx", title: "MDX" },
    });
  });

  it("has no previous page for the first page and no next page for the last", () => {
    expect(pageNeighbours(sidebar, "welcome").previous).toBeUndefined();
    expect(pageNeighbours(sidebar, "mdx").next).toBeUndefined();
  });
});
