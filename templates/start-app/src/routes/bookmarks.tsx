import { Container, Paper, Text, Title } from "@mantine/core";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { createBookmark, getBookmarks, removeBookmark } from "../bookmarks.functions.ts";
import { Bookmarks, bookmarksQueryOptions } from "../Bookmarks.tsx";
import classes from "./index.module.css";

export const Route = createFileRoute("/bookmarks")({
  loader: ({ context }) =>
    context.queryClient.query({ ...bookmarksQueryOptions(getBookmarks), staleTime: "static" }),
  component: BookmarksPage,
});

function BookmarksPage() {
  const list = useServerFn(getBookmarks);
  const add = useServerFn(createBookmark);
  const remove = useServerFn(removeBookmark);

  return (
    <Container size="sm" className={classes.page}>
      <Paper withBorder p="xl" className={classes.card}>
        <Title order={1}>Bookmarks</Title>
        <Text mt="sm" mb="md">
          Loaded on the server through TanStack Query and stored in Postgres.
        </Text>
        <Bookmarks
          api={{
            list: () => list(),
            add: (data) => add({ data }),
            remove: (id) => remove({ data: { id } }),
          }}
        />
      </Paper>
    </Container>
  );
}
