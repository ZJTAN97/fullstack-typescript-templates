import type { InferResponseType } from "hono/client";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { App } from "./App.tsx";
import { createApiClient, type ApiClient } from "./api-client.ts";

type HealthResponse = InferResponseType<ApiClient["api"]["health"]["$get"]>;

function stubFetch(body: HealthResponse): typeof fetch {
  return async () => Response.json(body);
}

describe("home page", () => {
  it("shows the API status reported by the health endpoint", async () => {
    const apiClient = createApiClient(stubFetch({ status: "ok" }));

    const screen = await render(<App apiClient={apiClient} initialUrl="/" />);

    await expect.element(screen.getByText("API status: ok")).toBeVisible();
  });
});
