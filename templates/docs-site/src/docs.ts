import { allDocs } from "content-collections";
import { buildSidebar, pageNeighbours } from "./navigation.ts";

export const sidebar = buildSidebar(allDocs);

export function findDoc(slug: string) {
  const doc = allDocs.find((candidate) => candidate.slug === slug);
  if (!doc) return undefined;
  const { title, description, mdx } = doc;
  return { title, description, mdx, ...pageNeighbours(sidebar, slug) };
}
