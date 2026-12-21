import { testClient } from "hono/testing";
import { describe, expect, it } from "vitest";
import { app } from "./app.ts";

describe("GET /api/health", () => {
  it("reports the API as healthy", async () => {
    const client = testClient(app);

    const res = await client.api.health.$get();

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });
});
