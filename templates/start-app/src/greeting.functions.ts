import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { greet } from "./greeting.server.ts";

export const getGreeting = createServerFn({ method: "POST" })
  .validator(z.object({ name: z.string().min(1).max(100) }))
  .handler(({ data }) => greet(data.name));
