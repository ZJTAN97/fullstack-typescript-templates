import { NavLink, Stack, Text } from "@mantine/core";
import { renderDocLink } from "./docLink.tsx";
import type { SidebarSection } from "./navigation.ts";

export function Sidebar({
  sections,
  activeSlug,
}: {
  sections: SidebarSection[];
  activeSlug: string | undefined;
}) {
  return (
    <Stack component="nav" aria-label="Docs" gap="md">
      {sections.map((section) => (
        <div key={section.title}>
          <Text size="xs" fw={700} tt="uppercase" c="dimmed" mb={4}>
            {section.title}
          </Text>
          {section.pages.map((page) => (
            <NavLink
              key={page.slug}
              label={page.title}
              active={page.slug === activeSlug}
              renderRoot={renderDocLink(page.slug)}
            />
          ))}
        </div>
      ))}
    </Stack>
  );
}
