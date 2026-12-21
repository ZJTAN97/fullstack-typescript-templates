import { Anchor, Container, Paper, Text, Title } from "@mantine/core";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { healthQueryOptions } from "../health.ts";
import classes from "./index.module.css";

export const Route = createFileRoute("/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(healthQueryOptions(context.apiClient)),
  component: HomePage,
});

function HomePage() {
  const { apiClient } = Route.useRouteContext();
  const { data } = useSuspenseQuery(healthQueryOptions(apiClient));

  return (
    <Container size="sm" className={classes.page}>
      <Paper withBorder p="xl" className={classes.card}>
        <Title order={1}>SPA + Hono starter</Title>
        <Text mt="sm">API status: {data.status}</Text>
        <Anchor mt="sm" display="block" renderRoot={(props) => <Link {...props} to="/todos" />}>
          Manage todos
        </Anchor>
      </Paper>
    </Container>
  );
}
