import "@mantine/core/styles.css";
import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { useState } from "react";
import type { ApiClient } from "./api-client.ts";
import { createAppRouter } from "./router.ts";
import { theme } from "./theme.ts";
import { createTodosCollection } from "./todos.ts";

interface AppProps {
  apiClient: ApiClient;
  initialUrl?: string;
}

export function App({ apiClient, initialUrl }: AppProps) {
  const [queryClient] = useState(() => new QueryClient());
  const [router] = useState(() =>
    createAppRouter(
      { apiClient, queryClient, todosCollection: createTodosCollection(apiClient, queryClient) },
      initialUrl ? createMemoryHistory({ initialEntries: [initialUrl] }) : undefined,
    ),
  );

  return (
    <MantineProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </MantineProvider>
  );
}
