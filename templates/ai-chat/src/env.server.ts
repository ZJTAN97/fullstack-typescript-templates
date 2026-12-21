import { z } from "zod";

const envSchema = z.object({
  AI_BASE_URL: z.url(),
  AI_API_KEY: z.string().min(1),
  AI_MODEL: z.string().min(1),
});

export const env = envSchema.parse(process.env);
