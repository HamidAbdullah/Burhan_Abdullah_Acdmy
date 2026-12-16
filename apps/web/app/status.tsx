"use client";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { useState } from "react";
import { health } from "../../../packages/api-client";
import { Button } from "@/components/ui/button";
import { english as copy } from "./messages";
function Probe() {
  const query = useQuery({
    queryKey: ["ready"],
    queryFn: ({ signal }) =>
      health(
        process.env.NEXT_PUBLIC_API_ORIGIN || "http://127.0.0.1:3001",
        "ready",
        signal,
      ),
    enabled: false,
    retry: false,
  });
  return (
    <div className="mt-10 flex flex-wrap items-center gap-4">
      <Button disabled={query.isFetching} onClick={() => query.refetch()}>
        {query.isFetching ? copy.pending : copy.check}{" "}
        <span aria-hidden>↗</span>
      </Button>
      <output>
        {query.isError
          ? copy.offline
          : query.data
            ? copy[query.data.status]
            : ""}
      </output>
    </div>
  );
}
export default function Status() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Probe />
    </QueryClientProvider>
  );
}
