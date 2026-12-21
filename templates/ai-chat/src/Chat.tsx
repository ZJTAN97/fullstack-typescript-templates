import { Alert, Badge, Button, Group, Paper, Stack, Text, TextInput } from "@mantine/core";
import { useChat } from "@tanstack/ai-react";
import type { ConnectionAdapter, UIMessage } from "@tanstack/ai-react";
import { useState, type FormEvent } from "react";
import classes from "./Chat.module.css";
import { convertTemperatureTool } from "./temperature.ts";

const browserOnlyThreadId = "browser-chat";
const tools = [convertTemperatureTool];
type Tools = typeof tools;
type ToolCallPart = Extract<UIMessage<Tools>["parts"][number], { type: "tool-call" }>;

interface ChatProps {
  connection: ConnectionAdapter;
}

export function Chat({ connection }: ChatProps) {
  const [input, setInput] = useState("");
  const { messages, sendMessage, isLoading, error, stop } = useChat({
    connection,
    threadId: browserOnlyThreadId,
    tools,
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

function ChatMessage({ message }: { message: UIMessage<Tools> }) {
  const parts = message.parts.filter(
    (part) => (part.type === "text" && part.content) || part.type === "tool-call",
  );
  if (parts.length === 0) return null;

  return (
    <Paper
      p="sm"
      withBorder
      className={message.role === "user" ? classes.userMessage : classes.assistantMessage}
    >
      {parts.map((part, index) =>
        part.type === "text" ? (
          <Text key={index} className={classes.messageText}>
            {part.content}
          </Text>
        ) : part.type === "tool-call" && part.name === "convert_temperature" ? (
          <TemperatureConversion key={part.id} part={part} />
        ) : null,
      )}
    </Paper>
  );
}

const unitSymbols = { celsius: "°C", fahrenheit: "°F" } as const;

function TemperatureConversion({ part }: { part: ToolCallPart }) {
  return (
    <Stack gap={4}>
      <Badge variant="light">Tool: {part.name}</Badge>
      <TemperatureConversionResult part={part} />
    </Stack>
  );
}

function TemperatureConversionResult({ part }: { part: ToolCallPart }) {
  if (part.state === "error") {
    return <Text c="red">Temperature conversion failed</Text>;
  }
  if (!part.input || !part.output) {
    return <Text c="dimmed">Converting temperature…</Text>;
  }
  const { value, unit } = part.input;
  const target = unit === "celsius" ? "fahrenheit" : "celsius";
  return (
    <Text fw={500}>
      {value} {unitSymbols[unit]} = {part.output[target]} {unitSymbols[target]}
    </Text>
  );
}
