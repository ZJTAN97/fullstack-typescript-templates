import { Button, Checkbox, Container, Group, Stack, TextInput, Title } from "@mantine/core";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { todoQueryOptions, updateTodoMutationOptions } from "../../todos.ts";
import classes from "./todos.module.css";

export const Route = createFileRoute("/todos/$todoId")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(todoQueryOptions(context.apiClient, params.todoId)),
  component: EditTodoPage,
});

function EditTodoPage() {
  const { apiClient } = Route.useRouteContext();
  const { todoId } = Route.useParams();
  const { data: todo } = useSuspenseQuery(todoQueryOptions(apiClient, todoId));
  const updateTodo = useMutation(updateTodoMutationOptions(apiClient));
  const navigate = useNavigate();
  const [title, setTitle] = useState(todo.title);
  const [completed, setCompleted] = useState(todo.completed);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateTodo.mutate(
      { id: todoId, title, completed },
      { onSuccess: () => navigate({ to: "/todos" }) },
    );
  }

  return (
    <Container size="sm" className={classes.page}>
      <Title order={1}>Edit todo</Title>
      <form onSubmit={handleSubmit}>
        <Stack mt="md">
          <TextInput
            label="Title"
            value={title}
            onChange={(event) => setTitle(event.currentTarget.value)}
          />
          <Checkbox
            label="Completed"
            checked={completed}
            onChange={(event) => setCompleted(event.currentTarget.checked)}
          />
          <Group>
            <Button type="submit" loading={updateTodo.isPending} disabled={!title.trim()}>
              Save
            </Button>
            <Button renderRoot={(props) => <Link {...props} to="/todos" />} variant="default">
              Cancel
            </Button>
          </Group>
        </Stack>
      </form>
    </Container>
  );
}
