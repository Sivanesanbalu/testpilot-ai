import { useEffect, useState } from "react";

export function useSyntheticRuns() {
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadRuns = async () => {
    try {
      const res = await fetch(
        "http://localhost:8000/synthetic/runs"
      );

      const data = await res.json();

      setRuns(data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRuns();
  }, []);

  return {
    runs,
    loading,
    refresh: loadRuns,
  };
}