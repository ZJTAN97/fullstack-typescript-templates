import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { App } from "./App.tsx";
import { createApiClient } from "./api-client.ts";
import type { Todo } from "./todos.ts";

function fakeTodosApi(initialTodos: Todo[]): typeof fetch {
  let todos = [...initialTodos];

  return async (input, init) => {
    const request = new Request(input, init);
    const id = new URL(request.url).pathname.split("/api/todos/")[1];
    const todo = todos.find((t) => t.id === Number(id));

    if (request.method === "GET" && !id) return Response.json(todos);
    if (request.method === "POST") {
      const created = { id: todos.length + 1, completed: false, ...(await request.json()) };
      todos.push(created);
      return Response.json(created, { status: 201 });
    }
    if (!todo) return Response.json({ error: "Todo not found" }, { status: 404 });
    if (request.method === "GET") return Response.json(todo);
    if (request.method === "PATCH") {
      Object.assign(todo, await request.json());
      return Response.json(todo);
    }
    if (request.method === "DELETE") {
      todos = todos.filter((t) => t !== todo);
      return new Response(null, { status: 204 });
    }
    throw new Error(`Unexpected request: ${request.method} ${request.url}`);
  };
}

function rejectUpdates(fetchTodos: typeof fetch): typeof fetch {
  return async (input, init) => {
    if (new Request(input, init).method === "PATCH") {
      return new Response("Internal Server Error", { status: 500 });
    }
    return fetchTodos(input, init);
  };
}

function holdUpdates(fetchTodos: typeof fetch) {
  const { promise: released, resolve: release } = Promise.withResolvers<void>();
  const { promise: updated, resolve: markUpdated } = Promise.withResolvers<void>();
  const heldFetch: typeof fetch = async (input, init) => {
    if (new Request(input, init).method !== "PATCH") return fetchTodos(input, init);
    await released;
    const response = await fetchTodos(input, init);
    markUpdated();
    return response;
  };
  return { fetch: heldFetch, release, updated };
}

function renderTodosApp(initialUrl: string, initialTodos: Todo[]) {
  const apiClient = createApiClient(fakeTodosApi(initialTodos));
  return render(<App apiClient={apiClient} initialUrl={initialUrl} />);
}

describe("todos pages", () => {
  it("lists the todos returned by the API", async () => {
    const screen = await renderTodosApp("/todos", [
      { id: 1, title: "Buy milk", completed: false },
      { id: 2, title: "Walk the dog", completed: true },
    ]);

    await expect.element(screen.getByText("Buy milk")).toBeVisible();
    await expect.element(screen.getByText("Walk the dog")).toBeVisible();
  });

  it("adds a new todo to the list", async () => {
    const screen = await renderTodosApp("/todos", []);

    await screen.getByLabelText("New todo").fill("Buy milk");
    await screen.getByRole("button", { name: "Add" }).click();

    await expect.element(screen.getByText("Buy milk")).toBeVisible();
    await expect.element(screen.getByLabelText("New todo")).toHaveValue("");
  });

  it("removes a deleted todo from the list", async () => {
    const screen = await renderTodosApp("/todos", [
      { id: 1, title: "Buy milk", completed: false },
      { id: 2, title: "Walk the dog", completed: false },
    ]);

    await screen.getByRole("button", { name: "Delete Buy milk" }).click();

    await expect.element(screen.getByText("Buy milk")).not.toBeInTheDocument();
    await expect.element(screen.getByText("Walk the dog")).toBeVisible();
  });

  it("edits a todo and returns to the updated list", async () => {
    const screen = await renderTodosApp("/todos", [{ id: 1, title: "Buy milk", completed: false }]);

    await screen.getByRole("link", { name: "Edit Buy milk" }).click();
    await screen.getByLabelText("Title").fill("Buy oat milk");
    await screen.getByLabelText("Completed").click();
    await screen.getByRole("button", { name: "Save" }).click();

    await expect.element(screen.getByRole("heading", { name: "Todos" })).toBeVisible();
    await expect.element(screen.getByText("Buy oat milk")).toBeVisible();
    await expect.element(screen.getByText("Buy milk")).not.toBeInTheDocument();
  });

  it("shows a toggled todo as completed straight away and keeps it once the server confirms", async () => {
    const api = holdUpdates(fakeTodosApi([{ id: 1, title: "Buy milk", completed: false }]));
    const screen = await render(<App apiClient={createApiClient(api.fetch)} initialUrl="/todos" />);
    const checkbox = screen.getByRole("checkbox", { name: "Complete Buy milk" });

    await checkbox.click();
    await expect.element(checkbox).toBeChecked();

    api.release();
    await api.updated;
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect.element(checkbox).toBeChecked();
  });

  it("rolls a toggled todo back when the server rejects the change", async () => {
    const api = holdUpdates(
      rejectUpdates(fakeTodosApi([{ id: 1, title: "Buy milk", completed: false }])),
    );
    const screen = await render(<App apiClient={createApiClient(api.fetch)} initialUrl="/todos" />);
    const checkbox = screen.getByRole("checkbox", { name: "Complete Buy milk" });

    await checkbox.click();
    await expect.element(checkbox).toBeChecked();

    api.release();
    await expect.element(checkbox).not.toBeChecked();
  });
});
