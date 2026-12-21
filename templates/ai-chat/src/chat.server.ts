import { chat, chatParamsFromRequest, toServerSentEventsResponse } from "@tanstack/ai";
import type { AnyTextAdapter } from "@tanstack/ai";
import { z } from "zod";
import { convertTemperature } from "./temperature.server.ts";

const clientMessagesSchema = z.array(
  z.looseObject({ role: z.enum(["user", "assistant", "tool", "reasoning", "activity"]) }),
);

function badRequest(error: string) {
  return Response.json({ error }, { status: 400 });
}

export async function handleChat(request: Request, adapter: AnyTextAdapter) {
  const params = await chatParamsFromRequest(request).catch((error: unknown) => {
    if (error instanceof Response) return undefined;
    throw error;
  });
  if (!params) return badRequest("The body is not a valid AG-UI chat request.");
  if (!clientMessagesSchema.safeParse(params.messages).success) {
    return badRequest("System and developer messages can only be set by the server.");
  }

  const abortController = new AbortController();
  const stream = chat({
    adapter,
    messages: params.messages,
    threadId: params.threadId,
    systemPrompts: ["You are a helpful assistant."],
    tools: [convertTemperature],
    abortController,
  });

  return toServerSentEventsResponse(stream, { abortController });
}
