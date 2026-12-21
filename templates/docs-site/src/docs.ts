import { allDocs } from "content-collections";
import { buildSidebar, pageNeighbours } from "./navigation.ts";
import { searchDocs } from "./search.ts";

export const sidebar = buildSidebar(allDocs);

export function findDoc(slug: string) {
  const doc = allDocs.find((candidate) => candidate.slug === slug);
  if (!doc) return undefined;
  const { title, description, mdx } = doc;
  return { title, description, mdx, ...pageNeighbours(sidebar, slug) };
}

export function search(query: string) {
  return searchDocs(allDocs, query);
}
