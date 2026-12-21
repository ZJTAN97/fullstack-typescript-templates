import { defineCollection, defineConfig } from "@content-collections/core";
import { compileMDX } from "@content-collections/mdx";
import rehypeShiki from "@shikijs/rehype";
import { z } from "zod";
import { frontmatterSchema } from "./src/frontmatter.ts";

const docs = defineCollection({
  name: "docs",
  directory: "content/docs",
  include: "*.mdx",
  schema: frontmatterSchema.extend({ content: z.string() }),
  transform: async (doc, context) => ({
    ...doc,
    slug: doc._meta.path,
    mdx: await compileMDX(context, doc, {
      rehypePlugins: [[rehypeShiki, { theme: "github-light" }]],
    }),
  }),
});

export default defineConfig({
  content: [docs],
});
