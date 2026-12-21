import { Container, Paper, Text, Title } from "@mantine/core";
import { fetchServerSentEvents } from "@tanstack/ai-react";
import { createFileRoute } from "@tanstack/react-router";
import { Chat } from "../Chat.tsx";
import classes from "./index.module.css";

export const Route = createFileRoute("/")({
  component: ChatPage,
});

const connection = fetchServerSentEvents("/api/chat");

function ChatPage() {
  return (
    <Container size="sm" className={classes.page}>
      <Paper withBorder p="xl" className={classes.card}>
        <Title order={1}>AI chat</Title>
        <Text mt="sm" mb="md">
          Replies stream from the model configured on the server. The conversation lives in this
          browser tab only.
        </Text>
        <Chat connection={connection} />
      </Paper>
    </Container>
  );
}
