import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { OverviewData, OverviewRange } from "./types";

export const overviewKeys = {
  all: ["overview"] as const,
  range: (range: OverviewRange) => [...overviewKeys.all, range] as const,
};

export function useOverview(range: OverviewRange) {
  return useQuery({
    queryKey: overviewKeys.range(range),
    queryFn: ({ signal }) => api.get<OverviewData>("/overview", { query: { range }, signal }),
    placeholderData: keepPreviousData,
  });
}
