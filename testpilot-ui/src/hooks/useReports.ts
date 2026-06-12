"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "@/lib/api";

export function useReports() {
  return useQuery({
    queryKey: ["reports"],

    queryFn: async () => {
      const { data } =
        await dashboardApi.reportHistory();

      return data;
    },

    refetchInterval: 10000,
  });
}