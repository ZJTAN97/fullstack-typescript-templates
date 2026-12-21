import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { beforeAll, describe, expect, it } from "vitest";
import { createServer } from "./server.ts";

let server: ReturnType<typeof createServer>;

beforeAll(async () => {
  const webDist = await mkdtemp(path.join(tmpdir(), "web-dist-"));
  await mkdir(path.join(webDist, "assets"));
  await writeFile(path.join(webDist, "index.html"), "<!doctype html><title>SPA</title>");
  await writeFile(path.join(webDist, "assets", "app.js"), "console.log('app');");
  server = createServer(drizzle.mock(), webDist);
});

describe("production server", () => {
  it("serves the SPA's index.html at the root", async () => {
    const res = await server.request("/");

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    expect(await res.text()).toContain("<title>SPA</title>");
  });

  it("serves built assets", async () => {
    const res = await server.request("/assets/app.js");

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("javascript");
    expect(await res.text()).toBe("console.log('app');");
  });

  it("falls back to index.html for client-side routes", async () => {
    const res = await server.request("/todos/42");

    expect(res.status).toBe(200);
    expect(await res.text()).toContain("<title>SPA</title>");
  });

  it("routes /api requests to the API", async () => {
    const res = await server.request("/api/health");

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });

  it("answers unknown /api paths with 404 instead of the SPA", async () => {
    const res = await server.request("/api/missing");

    expect(res.status).toBe(404);
    expect(await res.text()).not.toContain("<title>SPA</title>");
  });
});
