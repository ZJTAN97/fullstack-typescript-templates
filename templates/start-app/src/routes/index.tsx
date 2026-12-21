import { Container, Paper, Text, Title } from "@mantine/core";
import { createFileRoute } from "@tanstack/react-router";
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
      </Paper>
    </Container>
  );
}
