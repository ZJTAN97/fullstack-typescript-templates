import { env } from "./env.server.ts";

export function greet(name: string) {
  return `${env.GREETING}, ${name}!`;
}
