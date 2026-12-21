import { createFileRoute } from "@tanstack/react-router";
import { auth } from "../auth.ts";
import { handleChat } from "../chat.server.ts";
import { chatModel } from "../model.server.ts";

export const Route = createFileRoute("/api/chat")({
  server: {
    middleware: [auth],
    handlers: {
      POST: ({ request }) => handleChat(request, chatModel),
    },
  },
});
