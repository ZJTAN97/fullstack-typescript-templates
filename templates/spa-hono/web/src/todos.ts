import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { createCollection } from "@tanstack/react-db";
import {
  mutationOptions,
  queryOptions,
  type MutationFunctionContext,
  type QueryClient,
} from "@tanstack/react-query";
import { parseResponse, type InferRequestType, type InferResponseType } from "hono/client";
import type { ApiClient } from "./api-client.ts";

type TodoClient = ApiClient["api"]["todos"];
export type Todo = InferResponseType<TodoClient["$get"]>[number];
type NewTodo = InferRequestType<TodoClient["$post"]>["json"];
type TodoChanges = InferRequestType<TodoClient[":id"]["$patch"]>["json"];

const todosKey = ["todos"];

function updateTodo(apiClient: ApiClient, id: string, changes: TodoChanges) {
  return parseResponse(apiClient.api.todos[":id"].$patch({ param: { id }, json: changes }));
}

function invalidateTodos(
  _data: unknown,
  _variables: unknown,
  _result: unknown,
  { client }: MutationFunctionContext,
) {
  return client.invalidateQueries({ queryKey: todosKey });
}

export function createTodosCollection(apiClient: ApiClient, queryClient: QueryClient) {
  return createCollection(
    queryCollectionOptions({
      queryKey: todosKey,
      queryFn: () => parseResponse(apiClient.api.todos.$get()),
      queryClient,
      getKey: (todo) => todo.id,
      onUpdate: async ({ transaction, collection }) => {
        await Promise.all(
          transaction.mutations.map((mutation) =>
            updateTodo(apiClient, String(mutation.key), mutation.changes),
          ),
        );
        await collection.utils.refetch();
      },
    }),
  );
}

export type TodosCollection = ReturnType<typeof createTodosCollection>;

export function todoQueryOptions(apiClient: ApiClient, id: string) {
  return queryOptions({
    queryKey: [...todosKey, id],
    queryFn: () => parseResponse(apiClient.api.todos[":id"].$get({ param: { id } })),
  });
}

export function createTodoMutationOptions(apiClient: ApiClient) {
  return mutationOptions({
    mutationFn: (todo: NewTodo) => parseResponse(apiClient.api.todos.$post({ json: todo })),
    onSuccess: invalidateTodos,
  });
}

export function updateTodoMutationOptions(apiClient: ApiClient) {
  return mutationOptions({
    mutationFn: ({ id, ...changes }: TodoChanges & { id: string }) =>
      updateTodo(apiClient, id, changes),
    onSuccess: invalidateTodos,
  });
}

export function deleteTodoMutationOptions(apiClient: ApiClient) {
  return mutationOptions({
    mutationFn: (id: string) =>
      parseResponse(apiClient.api.todos[":id"].$delete({ param: { id } })),
    onSuccess: invalidateTodos,
  });
}
