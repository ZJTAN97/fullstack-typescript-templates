import { Alert, Button, Group, Paper, Stack, Text, TextInput } from "@mantine/core";
import { useChat } from "@tanstack/ai-react";
import type { ConnectionAdapter, UIMessage } from "@tanstack/ai-react";
import { useState, type FormEvent } from "react";
import classes from "./Chat.module.css";

const browserOnlyThreadId = "browser-chat";

interface ChatProps {
  connection: ConnectionAdapter;
}

export function Chat({ connection }: ChatProps) {
  const [input, setInput] = useState("");
  const { messages, sendMessage, isLoading, error, stop } = useChat({
    connection,
    threadId: browserOnlyThreadId,
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = input.trim();
    if (!message) return;
    void sendMessage(message);
    setInput("");
  }

  return (
    <Stack>
      <Stack gap="sm">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
      </Stack>
      {error && (
        <Alert color="red" title="Something went wrong">
          {error.message}
        </Alert>
      )}
      <form onSubmit={handleSubmit}>
        <Group align="end">
          <TextInput
            label="Message"
            placeholder="Ask anything"
            value={input}
            onChange={(event) => setInput(event.currentTarget.value)}
            className={classes.input}
          />
          {isLoading ? (
            <Button variant="default" onClick={stop}>
              Stop
            </Button>
          ) : (
            <Button type="submit">Send</Button>
          )}
        </Group>
      </form>
    </Stack>
  );
}

function ChatMessage({ message }: { message: UIMessage }) {
  const text = message.parts.map((part) => (part.type === "text" ? part.content : "")).join("");
  if (!text) return null;

  return (
    <Paper
      p="sm"
      withBorder
      className={message.role === "user" ? classes.userMessage : classes.assistantMessage}
    >
      <Text className={classes.messageText}>{text}</Text>
    </Paper>
  );
}
