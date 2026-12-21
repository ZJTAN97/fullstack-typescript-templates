import { describe, expect, it } from "vitest";
import { createTestClient } from "./test-client.ts";

describe("GET /api/health", () => {
  it("reports the API as healthy", async () => {
    const client = await createTestClient();

    const res = await client.api.health.$get();

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });
});
