import { defineCollection, defineConfig } from "@content-collections/core";
import { compileMDX } from "@content-collections/mdx";
import rehypeShiki from "@shikijs/rehype";
import remarkGfm from "remark-gfm";
import { z } from "zod";
import { frontmatterSchema } from "./src/frontmatter.ts";
import { toSearchText } from "./src/search.ts";

const docs = defineCollection({
  name: "docs",
  directory: "content/docs",
  include: "*.mdx",
  schema: frontmatterSchema.extend({ content: z.string() }),
  transform: async (doc, context) => {
    const { content, ...page } = doc;
    return {
      ...page,
      slug: doc._meta.path,
      searchText: toSearchText(content),
      mdx: await compileMDX(context, doc, {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [[rehypeShiki, { theme: "github-light" }]],
      }),
    };
  },
});

export default defineConfig({
  content: [docs],
});
