import { useEffect, useState } from "react";
import { dashboardApi } from "@/lib/api";

export function useProjects() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] =
    useState(true);

  const loadProjects = async () => {
    try {
      setIsLoading(true);

      const response =
        await dashboardApi.getProjects();

      setData(response.data);
    } catch (error) {
      console.error(
        "Failed to load projects",
        error
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  return {
    data,
    isLoading,
    refresh: loadProjects,
  };
}