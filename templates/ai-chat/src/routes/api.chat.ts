import { createFileRoute } from "@tanstack/react-router";
import { handleChat } from "../chat.server.ts";
import { chatModel } from "../model.server.ts";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: ({ request }) => handleChat(request, chatModel),
    },
  },
});
