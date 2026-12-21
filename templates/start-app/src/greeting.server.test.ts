import { describe, expect, it, vi } from "vitest";

vi.stubEnv("GREETING", "Hi");
const { greet } = await import("./greeting.server.ts");

describe("greet", () => {
  it("greets the given name with the configured greeting", () => {
    expect(greet("Ada")).toBe("Hi, Ada!");
  });
});
