import type { QueryClient } from "@tanstack/react-query";
import { createRouter, type RouterHistory } from "@tanstack/react-router";
import type { ApiClient } from "./api-client.ts";
import { routeTree } from "./routeTree.gen.ts";
import type { TodosCollection } from "./todos.ts";

export interface RouterContext {
  apiClient: ApiClient;
  queryClient: QueryClient;
  todosCollection: TodosCollection;
}

export function createAppRouter(context: RouterContext, history?: RouterHistory) {
  return createRouter({ routeTree, context, history });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
