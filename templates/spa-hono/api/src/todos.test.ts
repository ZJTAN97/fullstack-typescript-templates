import { describe, expect, it } from "vitest";
import { createTestClient } from "./test-client.ts";

describe("todos API", () => {
  it("lists todos in the order they were created", async () => {
    const client = await createTestClient();
    await client.api.todos.$post({ json: { title: "Buy milk" } });
    await client.api.todos.$post({ json: { title: "Walk the dog" } });

    const res = await client.api.todos.$get();

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([
      { id: 1, title: "Buy milk", completed: false },
      { id: 2, title: "Walk the dog", completed: false },
    ]);
  });

  it("rejects a todo with a blank title", async () => {
    const client = await createTestClient();

    const res = await client.api.todos.$post({ json: { title: "   " } });

    expect(res.status).toBe(400);
    expect(await (await client.api.todos.$get()).json()).toEqual([]);
  });

  it("returns a single todo by id", async () => {
    const client = await createTestClient();
    await client.api.todos.$post({ json: { title: "Buy milk" } });

    const res = await client.api.todos[":id"].$get({ param: { id: "1" } });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: 1, title: "Buy milk", completed: false });
  });

  it("responds 404 for a todo that does not exist", async () => {
    const client = await createTestClient();

    const res = await client.api.todos[":id"].$get({ param: { id: "42" } });

    expect(res.status).toBe(404);
  });

  it("updates a todo's title and completion", async () => {
    const client = await createTestClient();
    await client.api.todos.$post({ json: { title: "Buy milk" } });

    const res = await client.api.todos[":id"].$patch({
      param: { id: "1" },
      json: { title: "Buy oat milk", completed: true },
    });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: 1, title: "Buy oat milk", completed: true });
  });

  it("responds 404 when updating a todo that does not exist", async () => {
    const client = await createTestClient();

    const res = await client.api.todos[":id"].$patch({
      param: { id: "42" },
      json: { completed: true },
    });

    expect(res.status).toBe(404);
  });

  it("deletes a todo", async () => {
    const client = await createTestClient();
    await client.api.todos.$post({ json: { title: "Buy milk" } });

    const res = await client.api.todos[":id"].$delete({ param: { id: "1" } });

    expect(res.status).toBe(204);
    expect(await (await client.api.todos.$get()).json()).toEqual([]);
  });

  it("responds 404 when deleting a todo that does not exist", async () => {
    const client = await createTestClient();

    const res = await client.api.todos[":id"].$delete({ param: { id: "42" } });

    expect(res.status).toBe(404);
  });
});
