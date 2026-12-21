import { Button, Container, Group, Paper, Stack, Text, TextInput, Title } from "@mantine/core";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import {
  createTodoMutationOptions,
  deleteTodoMutationOptions,
  todosQueryOptions,
  type Todo,
} from "../../todos.ts";
import classes from "./todos.module.css";

export const Route = createFileRoute("/todos/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(todosQueryOptions(context.apiClient)),
  component: TodosPage,
});

function TodosPage() {
  const { apiClient } = Route.useRouteContext();
  const { data: todos } = useSuspenseQuery(todosQueryOptions(apiClient));

  return (
    <Container size="sm" className={classes.page}>
      <Title order={1}>Todos</Title>
      <NewTodoForm />
      <Stack mt="lg" gap="xs">
        {todos.map((todo) => (
          <TodoRow key={todo.id} todo={todo} />
        ))}
      </Stack>
    </Container>
  );
}

function TodoRow({ todo }: { todo: Todo }) {
  const { apiClient } = Route.useRouteContext();
  const deleteTodo = useMutation(deleteTodoMutationOptions(apiClient));

  return (
    <Paper withBorder p="sm">
      <Group justify="space-between">
        <Text className={todo.completed ? classes.completed : undefined}>{todo.title}</Text>
        <Group gap="xs">
          <Button
            renderRoot={(props) => (
              <Link {...props} to="/todos/$todoId" params={{ todoId: String(todo.id) }} />
            )}
            variant="subtle"
            size="xs"
            aria-label={`Edit ${todo.title}`}
          >
            Edit
          </Button>
          <Button
            variant="subtle"
            color="red"
            size="xs"
            aria-label={`Delete ${todo.title}`}
            loading={deleteTodo.isPending}
            onClick={() => deleteTodo.mutate(String(todo.id))}
          >
            Delete
          </Button>
        </Group>
      </Group>
    </Paper>
  );
}

function NewTodoForm() {
  const { apiClient } = Route.useRouteContext();
  const createTodo = useMutation(createTodoMutationOptions(apiClient));
  const [title, setTitle] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createTodo.mutate({ title }, { onSuccess: () => setTitle("") });
  }

  return (
    <form onSubmit={handleSubmit}>
      <Group mt="md" align="flex-end">
        <TextInput
          label="New todo"
          value={title}
          onChange={(event) => setTitle(event.currentTarget.value)}
          className={classes.titleInput}
        />
        <Button type="submit" loading={createTodo.isPending} disabled={!title.trim()}>
          Add
        </Button>
      </Group>
    </form>
  );
}
