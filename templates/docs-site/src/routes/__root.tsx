import "@mantine/core/styles.css";
import {
  Anchor,
  AppShell,
  Burger,
  ColorSchemeScript,
  Group,
  MantineProvider,
  mantineHtmlProps,
  Text,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useNavigate,
  useParams,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { DocSearch } from "../DocSearch.tsx";
import { search, sidebar } from "../docs.ts";
import { Sidebar } from "../Sidebar.tsx";
import { theme } from "../theme.ts";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Docs" },
    ],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: () => <Text>Page not found.</Text>,
});

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript />
        <HeadContent />
      </head>
      <body>
        <MantineProvider theme={theme}>{children}</MantineProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RootLayout() {
  const [opened, { toggle, close }] = useDisclosure();
  const { slug } = useParams({ strict: false });
  const navigate = useNavigate();

  return (
    <AppShell
      header={{ height: 56 }}
      navbar={{ width: 260, breakpoint: "sm", collapsed: { mobile: !opened } }}
      padding="xl"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" aria-label="Menu" />
            <Anchor fw={700} c="inherit" renderRoot={(props) => <Link {...props} to="/" />}>
              Docs
            </Anchor>
          </Group>
          <DocSearch
            search={search}
            onOpen={(target) => navigate({ to: "/docs/$slug", params: { slug: target } })}
          />
        </Group>
      </AppShell.Header>
      <AppShell.Navbar p="md" onClick={close}>
        <Sidebar sections={sidebar} activeSlug={slug} />
      </AppShell.Navbar>
      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
