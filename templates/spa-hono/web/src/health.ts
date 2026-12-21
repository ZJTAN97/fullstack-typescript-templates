import { queryOptions } from "@tanstack/react-query";
import type { ApiClient } from "./api-client.ts";

export function healthQueryOptions(apiClient: ApiClient) {
  return queryOptions({
    queryKey: ["health"],
    queryFn: async () => {
      const res = await apiClient.api.health.$get();
      if (!res.ok) throw new Error(`Health check failed with status ${res.status}`);
      return res.json();
    },
  });
}
