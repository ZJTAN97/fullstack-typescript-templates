import { openaiCompatibleText } from "@tanstack/ai-openai/compatible";
import { env } from "./env.server.ts";

export const chatModel = openaiCompatibleText(env.AI_MODEL, {
  baseURL: env.AI_BASE_URL,
  apiKey: env.AI_API_KEY,
});
