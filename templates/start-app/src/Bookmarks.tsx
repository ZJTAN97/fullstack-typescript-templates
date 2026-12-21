import { Anchor, Button, Group, Stack, Text, TextInput } from "@mantine/core";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import type { Bookmark, NewBookmark } from "./bookmarks.server.ts";
import classes from "./Bookmarks.module.css";

export interface BookmarksApi {
  list: () => Promise<Bookmark[]>;
  add: (input: NewBookmark) => Promise<unknown>;
  remove: (id: number) => Promise<void>;
}

const bookmarksQueryKey = ["bookmarks"];

export function bookmarksQueryOptions(list: BookmarksApi["list"]) {
  return queryOptions({ queryKey: bookmarksQueryKey, queryFn: list });
}

export function Bookmarks({ api }: { api: BookmarksApi }) {
  const { data: bookmarks } = useSuspenseQuery(bookmarksQueryOptions(api.list));
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: bookmarksQueryKey });
  const add = useMutation({ mutationFn: api.add, onSuccess });
  const remove = useMutation({ mutationFn: api.remove, onSuccess });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    add.mutate(
      { url, title },
      {
        onSuccess: () => {
          setUrl("");
          setTitle("");
        },
      },
    );
  }

  return (
    <Stack>
      <form onSubmit={handleSubmit}>
        <Group align="end">
          <TextInput
            label="URL"
            type="url"
            required
            value={url}
            onChange={(event) => setUrl(event.currentTarget.value)}
            className={classes.field}
          />
          <TextInput
            label="Title"
            placeholder="Defaults to the site name"
            value={title}
            onChange={(event) => setTitle(event.currentTarget.value)}
            className={classes.field}
          />
          <Button type="submit" loading={add.isPending}>
            Add bookmark
          </Button>
        </Group>
        {add.isError && (
          <Text mt="xs" c="red">
            Could not add the bookmark.
          </Text>
        )}
      </form>
      <ul className={classes.list}>
        {bookmarks.map((bookmark) => (
          <li key={bookmark.id} className={classes.item}>
            <Anchor href={bookmark.url} target="_blank" rel="noreferrer" className={classes.link}>
              {bookmark.title}
            </Anchor>
            <Button
              variant="subtle"
              color="red"
              size="xs"
              aria-label={`Delete ${bookmark.title}`}
              onClick={() => remove.mutate(bookmark.id)}
            >
              Delete
            </Button>
          </li>
        ))}
      </ul>
    </Stack>
  );
}
