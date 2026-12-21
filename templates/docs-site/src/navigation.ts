export type NavPage = { slug: string; title: string; section: string; order: number };
export type SidebarLink = { slug: string; title: string };
export type SidebarSection = { title: string; pages: SidebarLink[] };

export function buildSidebar(pages: NavPage[]): SidebarSection[] {
  const sections = new Map<string, SidebarLink[]>();
  for (const { slug, title, section } of pages.toSorted(byOrderThenTitle)) {
    sections.set(section, [...(sections.get(section) ?? []), { slug, title }]);
  }
  return Array.from(sections, ([title, links]) => ({ title, pages: links }));
}

function byOrderThenTitle(a: NavPage, b: NavPage) {
  return a.order - b.order || a.title.localeCompare(b.title);
}

export function pageNeighbours(sidebar: SidebarSection[], slug: string) {
  const pages = sidebar.flatMap((section) => section.pages);
  const index = pages.findIndex((page) => page.slug === slug);
  return { previous: pages[index - 1], next: pages[index + 1] };
}
