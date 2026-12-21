import { Anchor, Container, List, Text, Title } from "@mantine/core";
import { createFileRoute } from "@tanstack/react-router";
import { renderDocLink } from "../docLink.tsx";
import { sidebar } from "../docs.ts";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <Container size="md">
      <Title order={1}>Docs</Title>
      <Text mt="sm" c="dimmed">
        Placeholder content. Pick a page to start.
      </Text>
      {sidebar.map((section) => (
        <div key={section.title}>
          <Title order={2} size="h4" mt="xl" mb="xs">
            {section.title}
          </Title>
          <List>
            {section.pages.map((page) => (
              <List.Item key={page.slug}>
                <Anchor renderRoot={renderDocLink(page.slug)}>{page.title}</Anchor>
              </List.Item>
            ))}
          </List>
        </div>
      ))}
    </Container>
  );
}
