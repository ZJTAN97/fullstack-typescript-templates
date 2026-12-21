import { z } from "zod";

const envSchema = z.object({
  GREETING: z.string().min(1).default("Hello"),
  DATABASE_URL: z.url(),
});

export const env = envSchema.parse(process.env);
