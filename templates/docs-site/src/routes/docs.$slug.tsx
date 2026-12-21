import { Anchor, Container, Group, Text, Title } from "@mantine/core";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { renderDocLink } from "../docLink.tsx";
import { DocContent } from "../DocContent.tsx";
import { findDoc } from "../docs.ts";
import type { SidebarLink } from "../navigation.ts";

export const Route = createFileRoute("/docs/$slug")({
  loader: ({ params }) => {
    const doc = findDoc(params.slug);
    if (!doc) throw notFound();
    return doc;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} | Docs` },
          { name: "description", content: loaderData.description },
        ]
      : [],
  }),
  component: DocPage,
});

function DocPage() {
  const { title, description, mdx, previous, next } = Route.useLoaderData();

  return (
    <Container size="md">
      <Title order={1}>{title}</Title>
      <Text mt="xs" mb="xl" c="dimmed">
        {description}
      </Text>
      <DocContent mdx={mdx} />
      <Group justify="space-between" mt="xl">
        <PageLink page={previous} label="Previous" />
        <PageLink page={next} label="Next" />
      </Group>
    </Container>
  );
}

function PageLink({ page, label }: { page: SidebarLink | undefined; label: string }) {
  if (!page) return <span />;
  return (
    <Anchor renderRoot={renderDocLink(page.slug)}>
      {label}: {page.title}
    </Anchor>
  );
}
