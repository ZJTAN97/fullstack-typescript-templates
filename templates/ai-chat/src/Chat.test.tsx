import { MantineProvider } from "@mantine/core";
import { fakeText } from "@tanstack/ai/testing";
import { fetchServerSentEvents } from "@tanstack/ai-react";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { Chat } from "./Chat.tsx";
import { handleChat } from "./chat.server.ts";
import { theme } from "./theme.ts";

async function renderChat(model: ReturnType<typeof fakeText>) {
  const connection = fetchServerSentEvents("/api/chat", {
    fetchClient: (_url, init) => handleChat(new Request("http://localhost/api/chat", init), model),
  });
  const screen = await render(
    <MantineProvider theme={theme}>
      <Chat connection={connection} />
    </MantineProvider>,
  );
  const messageInput = screen.getByRole("textbox", { name: "Message" });

  async function send(message: string) {
    await messageInput.fill(message);
    await screen.getByRole("button", { name: "Send" }).click();
  }

  return { screen, messageInput, send };
}

describe("chat", () => {
  it("shows the sent message and the streamed reply", async () => {
    const model = fakeText({ tokensPerSecond: 200 });
    model.setResponses([{ text: "Hello there, Ada!" }]);
    const { screen, messageInput, send } = await renderChat(model);

    await send("Say hello");

    await expect.element(screen.getByText("Say hello")).toBeVisible();
    await expect.element(screen.getByText("Hello there, Ada!")).toBeVisible();
    await expect.element(messageInput).toHaveValue("");
  });

  it("shows the error when the model fails", async () => {
    const model = fakeText();
    model.setResponses([{ error: "The model is unavailable" }]);
    const { screen, send } = await renderChat(model);

    await send("Say hello");

    await expect.element(screen.getByText("The model is unavailable")).toBeVisible();
  });
});
