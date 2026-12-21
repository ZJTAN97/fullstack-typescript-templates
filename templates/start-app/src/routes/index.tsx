import { Anchor, Container, Paper, Text, Title } from "@mantine/core";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { getGreeting } from "../greeting.functions.ts";
import { GreetingForm } from "../GreetingForm.tsx";
import classes from "./index.module.css";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const greetOnServer = useServerFn(getGreeting);

  return (
    <Container size="sm" className={classes.page}>
      <Paper withBorder p="xl" className={classes.card}>
        <Title order={1}>TanStack Start starter</Title>
        <Text mt="sm" mb="md">
          The greeting comes from a server function.
        </Text>
        <GreetingForm greet={(name) => greetOnServer({ data: { name } })} />
        <Anchor mt="lg" display="block" renderRoot={(props) => <Link {...props} to="/bookmarks" />}>
          Bookmarks: a Postgres-backed example
        </Anchor>
      </Paper>
    </Container>
  );
}
