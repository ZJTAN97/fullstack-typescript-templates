import { queryOptions } from "@tanstack/react-query";
import { parseResponse } from "hono/client";
import type { ApiClient } from "./api-client.ts";

export function healthQueryOptions(apiClient: ApiClient) {
  return queryOptions({
    queryKey: ["health"],
    queryFn: () => parseResponse(apiClient.api.health.$get()),
  });
}
