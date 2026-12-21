import { describe, expect, it } from "vitest";
import { frontmatterSchema } from "./frontmatter.ts";

const valid = {
  title: "Getting started",
  description: "Install and run the docs site.",
  section: "Introduction",
  order: 1,
};

describe("frontmatterSchema", () => {
  it("accepts complete frontmatter", () => {
    expect(frontmatterSchema.parse(valid)).toEqual(valid);
  });

  it.each([
    ["a missing title", { ...valid, title: undefined }],
    ["an empty title", { ...valid, title: "" }],
    ["an empty section", { ...valid, section: " " }],
    ["a fractional order", { ...valid, order: 1.5 }],
    ["an order given as text", { ...valid, order: "1" }],
    ["a misspelled field", { ...valid, sectoin: "Introduction" }],
  ])("rejects %s", (_case, frontmatter) => {
    expect(frontmatterSchema.safeParse(frontmatter).success).toBe(false);
  });
});
