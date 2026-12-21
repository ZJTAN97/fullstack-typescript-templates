import { describe, expect, it } from "vitest";
import { searchDocs, toSearchText } from "./search.ts";

describe("toSearchText", () => {
  it("keeps code exactly as written, including generics and arrow functions", () => {
    const mdx = [
      "Export `ReturnType<typeof createApp>` as the type.",
      "",
      "```tsx",
      'const client = hc<AppType>("/");',
      "<Anchor renderRoot={(props) => <Link {...props} />}>Home</Anchor>",
      "```",
    ].join("\n");

    expect(toSearchText(mdx)).toBe(
      'Export ReturnType<typeof createApp> as the type. const client = hc<AppType>("/"); <Anchor renderRoot={(props) => <Link {...props} />}>Home</Anchor>',
    );
  });

  it("turns MDX into plain words, keeping link text and code", () => {
    const mdx = [
      "## Run it",
      "",
      "Use **pnpm** and read [the README](./README.md).",
      "",
      '<Callout title="Tip">Start `docker compose` first.</Callout>',
      "",
      "```sh",
      "pnpm dev",
      "```",
      "",
      "| Command | What it does |",
      "| ------- | ------------ |",
      "| `pnpm test` | Runs _all_ tests |",
      "",
      "Set `AI_BASE_URL`.",
      "",
      "- First item",
      "1. Numbered item",
    ].join("\n");

    expect(toSearchText(mdx)).toBe(
      "Run it Use pnpm and read the README. Tip Start docker compose first. pnpm dev Command What it does pnpm test Runs all tests Set AI_BASE_URL. First item Numbered item",
    );
  });
});

const page = {
  slug: "page",
  title: "Page",
  section: "Guide",
  description: "A page.",
  searchText: "",
};

describe("searchDocs", () => {
  it("finds pages whose text contains every word of the query, ignoring case", () => {
    const pages = [
      { ...page, slug: "docker", searchText: "Build the Docker image with docker build." },
      { ...page, slug: "tests", searchText: "Tests run without Docker or network access." },
      { ...page, slug: "zod", searchText: "Parse environment variables with Zod." },
    ];

    expect(searchDocs(pages, "docker BUILD").map((result) => result.slug)).toEqual(["docker"]);
    expect(searchDocs(pages, "docker").map((result) => result.slug)).toEqual(["docker", "tests"]);
  });

  it("matches query words against the start of words, not their middle", () => {
    const pages = [
      { ...page, slug: "theme", searchText: "Edit the theme file." },
      { ...page, slug: "other", searchText: "Another option." },
    ];

    expect(searchDocs(pages, "the").map((result) => result.slug)).toEqual(["theme"]);
    expect(searchDocs(pages, "opt").map((result) => result.slug)).toEqual(["other"]);
  });

  it("matches titles and descriptions too, and ranks title matches first", () => {
    const pages = [
      { ...page, slug: "mentions", searchText: "Styling uses CSS Modules." },
      { ...page, slug: "described", description: "How styling works." },
      { ...page, slug: "titled", title: "Styling" },
    ];

    expect(searchDocs(pages, "styling").map((result) => result.slug)).toEqual([
      "titled",
      "described",
      "mentions",
    ]);
  });

  it("shows up to eight words either side of the first match as the excerpt", () => {
    const searchText =
      "Every template has a Dockerfile. The image runs on Node 24 and listens on port 3000 by default, which you can change.";

    const [result] = searchDocs([{ ...page, searchText }], "PORT");

    expect(result?.excerpt).toBe(
      "…image runs on Node 24 and listens on port 3000 by default, which you can change.",
    );
  });

  it("shows the description as the excerpt when the text doesn't match", () => {
    const [result] = searchDocs(
      [{ ...page, title: "Styling", description: "CSS Modules." }],
      "styling",
    );

    expect(result?.excerpt).toBe("CSS Modules.");
  });

  it("returns nothing for a blank query", () => {
    expect(searchDocs([page], "   ")).toEqual([]);
  });
});
